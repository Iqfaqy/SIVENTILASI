"use server";

import { revalidatePath } from "next/cache";
import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { requireAuth } from "@/lib/auth";
import { inspectionSchema, type InspectionInput } from "@/lib/validations";
import { generateAutomaticRecommendation } from "@/lib/recommendations";
import { calculatePercentage } from "@/lib/utils";
import type {
  FollowUpStatus,
  InspectionWithUser,
  VentilationCondition,
} from "@/types";

export interface InspectionQueryParams {
  search?: string;
  ventilation?: VentilationCondition | "ALL";
  followUp?: FollowUpStatus | "ALL";
  dateFrom?: string;
  dateTo?: string;
  sortBy?:
    | "inspectionDate"
    | "houseNumber"
    | "ventilationCondition"
    | "followUpStatus"
    | "createdAt";
  sortOrder?: "asc" | "desc";
  page?: number;
  pageSize?: number;
}

export interface PaginatedInspectionsResult {
  items: InspectionWithUser[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

export interface ActionResult<T = unknown> {
  success: boolean;
  message?: string;
  error?: string;
  data?: T;
}

function serializeInspection(item: {
  id: string;
  houseNumber: string;
  address: string;
  inspectionDate: Date;
  ventilationCondition: "MEMADAI" | "TERBATAS";
  windowCondition: "SERING_DIBUKA" | "JARANG_DIBUKA";
  airCondition: "TIDAK_PENGAP" | "PENGAP";
  occupantComplaint: "ADA" | "TIDAK_ADA";
  officerNotes: string | null;
  followUpStatus: "BELUM_DITINDAKLANJUTI" | "DALAM_PROSES" | "SELESAI";
  recommendation: string;
  userId: string;
  createdAt: Date;
  updatedAt: Date;
  user: {
    id: string;
    name: string;
    email: string;
    role: "ADMIN" | "PETUGAS";
  };
}): InspectionWithUser {
  return {
    ...item,
    inspectionDate: item.inspectionDate.toISOString(),
    createdAt: item.createdAt.toISOString(),
    updatedAt: item.updatedAt.toISOString(),
  };
}

function buildWhereClause(params: {
  search?: string;
  ventilation?: VentilationCondition | "ALL";
  followUp?: FollowUpStatus | "ALL";
  dateFrom?: string;
  dateTo?: string;
  onlyNeedsFollowUp?: boolean;
}): Prisma.InspectionWhereInput {
  const where: Prisma.InspectionWhereInput = {};

  if (params.search && params.search.trim().length > 0) {
    const keyword = params.search.trim();
    where.OR = [
      { houseNumber: { contains: keyword } },
      { address: { contains: keyword } },
    ];
  }

  if (params.ventilation && params.ventilation !== "ALL") {
    where.ventilationCondition = params.ventilation;
  }

  if (params.onlyNeedsFollowUp) {
    where.followUpStatus = { not: "SELESAI" };
  } else if (params.followUp && params.followUp !== "ALL") {
    where.followUpStatus = params.followUp;
  }

  if (params.dateFrom || params.dateTo) {
    where.inspectionDate = {};
    if (params.dateFrom) {
      where.inspectionDate.gte = new Date(`${params.dateFrom}T00:00:00.000Z`);
    }
    if (params.dateTo) {
      where.inspectionDate.lte = new Date(`${params.dateTo}T23:59:59.999Z`);
    }
  }

  return where;
}

export async function getInspections(
  params: InspectionQueryParams = {}
): Promise<PaginatedInspectionsResult> {
  await requireAuth();

  const page = Math.max(1, params.page ?? 1);
  const pageSize = Math.min(50, Math.max(1, params.pageSize ?? 10));
  const where = buildWhereClause(params);

  const sortField = params.sortBy ?? "inspectionDate";
  const sortOrder = params.sortOrder ?? "desc";

  const orderBy: Prisma.InspectionOrderByWithRelationInput[] = [
    { [sortField]: sortOrder },
    { createdAt: "desc" },
  ];

  const [total, records] = await Promise.all([
    prisma.inspection.count({ where }),
    prisma.inspection.findMany({
      where,
      include: {
        user: {
          select: { id: true, name: true, email: true, role: true },
        },
      },
      orderBy,
      skip: (page - 1) * pageSize,
      take: pageSize,
    }),
  ]);

  return {
    items: records.map(serializeInspection),
    total,
    page,
    pageSize,
    totalPages: Math.max(1, Math.ceil(total / pageSize)),
  };
}

export async function getInspectionById(
  id: string
): Promise<InspectionWithUser | null> {
  await requireAuth();

  if (!id || typeof id !== "string") return null;

  const record = await prisma.inspection.findUnique({
    where: { id },
    include: {
      user: {
        select: { id: true, name: true, email: true, role: true },
      },
    },
  });

  return record ? serializeInspection(record) : null;
}

export async function createInspectionAction(
  input: InspectionInput
): Promise<ActionResult<{ id: string }>> {
  try {
    const user = await requireAuth();

    const parsed = inspectionSchema.safeParse(input);
    if (!parsed.success) {
      return {
        success: false,
        error:
          parsed.error.issues[0]?.message ?? "Data formulir tidak valid.",
      };
    }

    const data = parsed.data;
    const recommendationText =
      data.recommendation && data.recommendation.trim().length > 0
        ? data.recommendation.trim()
        : generateAutomaticRecommendation({
            ventilationCondition: data.ventilationCondition,
            windowCondition: data.windowCondition,
            airCondition: data.airCondition,
          });

    const parsedDate = new Date(`${data.inspectionDate}T12:00:00.000Z`);
    if (Number.isNaN(parsedDate.getTime())) {
      return {
        success: false,
        error: "Tanggal inspeksi tidak valid.",
      };
    }

    const created = await prisma.inspection.create({
      data: {
        houseNumber: data.houseNumber.trim(),
        address: data.address.trim(),
        inspectionDate: parsedDate,
        ventilationCondition: data.ventilationCondition,
        windowCondition: data.windowCondition,
        airCondition: data.airCondition,
        occupantComplaint: data.occupantComplaint,
        officerNotes: data.officerNotes?.trim() || null,
        followUpStatus: data.followUpStatus,
        recommendation: recommendationText,
        userId: user.id,
      },
    });

    revalidatePath("/dashboard");
    revalidatePath("/inspeksi");
    revalidatePath("/analisis");
    revalidatePath("/laporan");

    return {
      success: true,
      message: "Data inspeksi berhasil disimpan.",
      data: { id: created.id },
    };
  } catch (error) {
    if (error instanceof Error && error.message === "UNAUTHORIZED") {
      return {
        success: false,
        error: "Sesi Anda telah berakhir. Silakan login kembali.",
      };
    }
    console.error("Gagal menyimpan inspeksi:", error);
    return {
      success: false,
      error: "Gagal menyimpan data inspeksi ke database.",
    };
  }
}

export async function updateInspectionAction(
  id: string,
  input: InspectionInput
): Promise<ActionResult<{ id: string }>> {
  try {
    const user = await requireAuth();

    const existing = await prisma.inspection.findUnique({
      where: { id },
    });

    if (!existing) {
      return {
        success: false,
        error: "Data inspeksi tidak ditemukan.",
      };
    }

    const parsed = inspectionSchema.safeParse(input);
    if (!parsed.success) {
      return {
        success: false,
        error:
          parsed.error.issues[0]?.message ?? "Data formulir tidak valid.",
      };
    }

    const data = parsed.data;
    const isOwner = existing.userId === user.id;
    const isAdmin = user.role === "ADMIN";

    // Pemeriksaan hak akses pada server:
    // ADMIN dapat mengubah seluruh field; PETUGAS dapat mengubah penuh data miliknya,
    // atau mengelola tindak lanjut/catatan/rekomendasi pada data petugas lain.
    if (!isAdmin && !isOwner) {
      const existingDateStr = existing.inspectionDate.toISOString().slice(0, 10);
      const coreChanged =
        existing.houseNumber !== data.houseNumber.trim() ||
        existing.address !== data.address.trim() ||
        existingDateStr !== data.inspectionDate ||
        existing.ventilationCondition !== data.ventilationCondition ||
        existing.windowCondition !== data.windowCondition ||
        existing.airCondition !== data.airCondition ||
        existing.occupantComplaint !== data.occupantComplaint;

      if (coreChanged) {
        return {
          success: false,
          error:
            "Anda hanya memiliki hak akses penuh untuk mengubah data inspeksi yang Anda buat sendiri. Untuk data petugas lain, Anda hanya dapat memperbarui tindak lanjut, catatan, dan rekomendasi.",
        };
      }
    }

    const recommendationText =
      data.recommendation && data.recommendation.trim().length > 0
        ? data.recommendation.trim()
        : generateAutomaticRecommendation({
            ventilationCondition: data.ventilationCondition,
            windowCondition: data.windowCondition,
            airCondition: data.airCondition,
          });

    const parsedDate = new Date(`${data.inspectionDate}T12:00:00.000Z`);
    if (Number.isNaN(parsedDate.getTime())) {
      return {
        success: false,
        error: "Tanggal inspeksi tidak valid.",
      };
    }

    await prisma.inspection.update({
      where: { id },
      data: {
        houseNumber: data.houseNumber.trim(),
        address: data.address.trim(),
        inspectionDate: parsedDate,
        ventilationCondition: data.ventilationCondition,
        windowCondition: data.windowCondition,
        airCondition: data.airCondition,
        occupantComplaint: data.occupantComplaint,
        officerNotes: data.officerNotes?.trim() || null,
        followUpStatus: data.followUpStatus,
        recommendation: recommendationText,
      },
    });

    revalidatePath("/dashboard");
    revalidatePath("/inspeksi");
    revalidatePath(`/inspeksi/${id}`);
    revalidatePath("/analisis");
    revalidatePath("/laporan");

    return {
      success: true,
      message: "Data inspeksi berhasil diperbarui.",
      data: { id },
    };
  } catch (error) {
    if (error instanceof Error && error.message === "UNAUTHORIZED") {
      return {
        success: false,
        error: "Sesi Anda telah berakhir. Silakan login kembali.",
      };
    }
    console.error("Gagal memperbarui inspeksi:", error);
    return {
      success: false,
      error: "Terjadi kesalahan saat memperbarui data inspeksi.",
    };
  }
}

export async function deleteInspectionAction(
  id: string
): Promise<ActionResult> {
  try {
    const user = await requireAuth();

    if (user.role !== "ADMIN") {
      return {
        success: false,
        error:
          "Akses ditolak. Hanya Administrator yang diperbolehkan menghapus data inspeksi.",
      };
    }

    const existing = await prisma.inspection.findUnique({
      where: { id },
      select: { id: true },
    });

    if (!existing) {
      return {
        success: false,
        error: "Data inspeksi tidak ditemukan atau sudah dihapus.",
      };
    }

    await prisma.inspection.delete({ where: { id } });

    revalidatePath("/dashboard");
    revalidatePath("/inspeksi");
    revalidatePath("/analisis");
    revalidatePath("/laporan");

    return {
      success: true,
      message: "Data inspeksi berhasil dihapus.",
    };
  } catch (error) {
    if (error instanceof Error && error.message === "UNAUTHORIZED") {
      return {
        success: false,
        error: "Sesi Anda telah berakhir. Silakan login kembali.",
      };
    }
    console.error("Gagal menghapus inspeksi:", error);
    return {
      success: false,
      error: "Terjadi kesalahan saat menghapus data inspeksi.",
    };
  }
}

export interface ReportFilterParams {
  reportType?: "ALL" | "BY_DATE" | "BY_VENTILATION" | "FOLLOW_UP";
  ventilation?: VentilationCondition | "ALL";
  dateFrom?: string;
  dateTo?: string;
}

export interface ReportDataResult {
  items: InspectionWithUser[];
  total: number;
  limitedCount: number;
  adequateCount: number;
  limitedPercentage: number;
  adequatePercentage: number;
  followUpCount: number;
}

export async function getReportData(
  params: ReportFilterParams = {}
): Promise<ReportDataResult> {
  await requireAuth();

  const where = buildWhereClause({
    ventilation:
      params.reportType === "BY_VENTILATION"
        ? params.ventilation
        : params.ventilation ?? "ALL",
    dateFrom: params.dateFrom,
    dateTo: params.dateTo,
    onlyNeedsFollowUp: params.reportType === "FOLLOW_UP",
  });

  const records = await prisma.inspection.findMany({
    where,
    include: {
      user: {
        select: { id: true, name: true, email: true, role: true },
      },
    },
    orderBy: [{ inspectionDate: "desc" }, { houseNumber: "asc" }],
  });

  const total = records.length;
  const limitedCount = records.filter(
    (r) => r.ventilationCondition === "TERBATAS"
  ).length;
  const adequateCount = records.filter(
    (r) => r.ventilationCondition === "MEMADAI"
  ).length;
  const followUpCount = records.filter(
    (r) => r.followUpStatus !== "SELESAI"
  ).length;

  return {
    items: records.map(serializeInspection),
    total,
    limitedCount,
    adequateCount,
    limitedPercentage: calculatePercentage(limitedCount, total),
    adequatePercentage: calculatePercentage(adequateCount, total),
    followUpCount,
  };
}
