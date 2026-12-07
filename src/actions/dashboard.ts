"use server";

import { prisma } from "@/lib/prisma";
import { requireAuth } from "@/lib/auth";
import {
  calculatePercentage,
  formatPercentage,
  formatTanggalIndonesia,
} from "@/lib/utils";
import type {
  DashboardSummary,
  InspectionWithUser,
  TrendPoint,
} from "@/types";

export interface DashboardDataResult {
  summary: DashboardSummary;
  recentInspections: InspectionWithUser[];
  followUpInspections: InspectionWithUser[];
  trendByDate: TrendPoint[];
  trendByMonth: TrendPoint[];
  conditionBreakdown: Array<{
    name: string;
    jumlah: number;
    persentase: number;
    fill: string;
  }>;
  factorSummary: Array<{
    indikator: string;
    jumlah: number;
    persentase: number;
    keterangan: string;
  }>;
  interpretations: string[];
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

export async function getDashboardAndAnalysisData(): Promise<DashboardDataResult> {
  await requireAuth();

  const [
    totalHouses,
    limitedVentilation,
    adequateVentilation,
    rarelyOpenedWindows,
    stuffyAir,
    withComplaints,
    needsFollowUp,
    allInspections,
  ] = await Promise.all([
    prisma.inspection.count(),
    prisma.inspection.count({ where: { ventilationCondition: "TERBATAS" } }),
    prisma.inspection.count({ where: { ventilationCondition: "MEMADAI" } }),
    prisma.inspection.count({ where: { windowCondition: "JARANG_DIBUKA" } }),
    prisma.inspection.count({ where: { airCondition: "PENGAP" } }),
    prisma.inspection.count({ where: { occupantComplaint: "ADA" } }),
    prisma.inspection.count({ where: { followUpStatus: { not: "SELESAI" } } }),
    prisma.inspection.findMany({
      include: {
        user: {
          select: { id: true, name: true, email: true, role: true },
        },
      },
      orderBy: [{ inspectionDate: "desc" }, { createdAt: "desc" }],
    }),
  ]);

  const limitedPercentage = calculatePercentage(limitedVentilation, totalHouses);
  const adequatePercentage = calculatePercentage(
    adequateVentilation,
    totalHouses
  );

  const lastInspectionDate =
    allInspections.length > 0
      ? allInspections[0].inspectionDate.toISOString()
      : null;

  const recentInspections = allInspections.slice(0, 5).map(serializeInspection);
  const followUpInspections = allInspections
    .filter((item) => item.followUpStatus !== "SELESAI")
    .slice(0, 6)
    .map(serializeInspection);

  // Kelompokkan tren berdasarkan tanggal (urut naik)
  const dateMap = new Map<string, TrendPoint>();
  const monthMap = new Map<string, TrendPoint>();

  const chronological = [...allInspections].sort(
    (a, b) => a.inspectionDate.getTime() - b.inspectionDate.getTime()
  );

  for (const item of chronological) {
    const dateKey = item.inspectionDate.toISOString().slice(0, 10);
    const dateLabel = formatTanggalIndonesia(item.inspectionDate, "dd MMM");
    const existingDate = dateMap.get(dateKey) ?? {
      label: dateLabel,
      dateKey,
      total: 0,
      terbatas: 0,
      memadai: 0,
    };
    existingDate.total += 1;
    if (item.ventilationCondition === "TERBATAS") {
      existingDate.terbatas += 1;
    } else {
      existingDate.memadai += 1;
    }
    dateMap.set(dateKey, existingDate);

    const monthKey = item.inspectionDate.toISOString().slice(0, 7);
    const monthLabel = formatTanggalIndonesia(item.inspectionDate, "MMM yyyy");
    const existingMonth = monthMap.get(monthKey) ?? {
      label: monthLabel,
      dateKey: monthKey,
      total: 0,
      terbatas: 0,
      memadai: 0,
    };
    existingMonth.total += 1;
    if (item.ventilationCondition === "TERBATAS") {
      existingMonth.terbatas += 1;
    } else {
      existingMonth.memadai += 1;
    }
    monthMap.set(monthKey, existingMonth);
  }

  const conditionBreakdown = [
    {
      name: "Ventilasi Terbatas",
      jumlah: limitedVentilation,
      persentase: limitedPercentage,
      fill: "#DC2626",
    },
    {
      name: "Ventilasi Memadai",
      jumlah: adequateVentilation,
      persentase: adequatePercentage,
      fill: "#16A34A",
    },
  ];

  const factorSummary = [
    {
      indikator: "Ventilasi Terbatas",
      jumlah: limitedVentilation,
      persentase: limitedPercentage,
      keterangan: "Rumah yang membutuhkan perhatian dan evaluasi bukaan ventilasi.",
    },
    {
      indikator: "Ventilasi Memadai",
      jumlah: adequateVentilation,
      persentase: adequatePercentage,
      keterangan: "Rumah yang tercatat memiliki kondisi ventilasi memadai.",
    },
    {
      indikator: "Jendela Jarang Dibuka",
      jumlah: rarelyOpenedWindows,
      persentase: calculatePercentage(rarelyOpenedWindows, totalHouses),
      keterangan: "Penghuni perlu diedukasi untuk membuka jendela secara rutin.",
    },
    {
      indikator: "Kondisi Udara Pengap",
      jumlah: stuffyAir,
      persentase: calculatePercentage(stuffyAir, totalHouses),
      keterangan: "Memerlukan pemeriksaan lanjutan terhadap sirkulasi udara ruangan.",
    },
    {
      indikator: "Ada Keluhan Penghuni",
      jumlah: withComplaints,
      persentase: calculatePercentage(withComplaints, totalHouses),
      keterangan: "Keluhan penghuni terkait kenyamanan udara atau kondisi rumah.",
    },
    {
      indikator: "Perlu Tindak Lanjut",
      jumlah: needsFollowUp,
      persentase: calculatePercentage(needsFollowUp, totalHouses),
      keterangan: "Status belum ditindaklanjuti atau masih dalam proses.",
    },
  ];

  const interpretations: string[] = [];
  if (totalHouses === 0) {
    interpretations.push(
      "Belum tersedia data inspeksi yang cukup untuk dianalisis. Silakan tambahkan data inspeksi terlebih dahulu."
    );
  } else {
    interpretations.push(
      `Dari total ${totalHouses} rumah yang diperiksa, sebanyak ${limitedVentilation} rumah (${formatPercentage(limitedPercentage)}) memiliki kategori ventilasi terbatas dan ${adequateVentilation} rumah (${formatPercentage(adequatePercentage)}) memiliki kategori ventilasi memadai.`
    );

    if (limitedVentilation > 0) {
      interpretations.push(
        `Sebanyak ${formatPercentage(limitedPercentage)} rumah yang diperiksa memiliki ventilasi terbatas. Kondisi ini menunjukkan perlunya perhatian dan tindak lanjut terhadap perbaikan atau penambahan ventilasi serta edukasi pertukaran udara.`
      );
    } else {
      interpretations.push(
        "Seluruh rumah yang tercatat saat ini berada pada kategori ventilasi memadai. Pertahankan pemantauan berkala dan kebiasaan menjaga sirkulasi udara."
      );
    }

    if (rarelyOpenedWindows > 0 || stuffyAir > 0) {
      interpretations.push(
        `Tercatat ${rarelyOpenedWindows} rumah (${formatPercentage(calculatePercentage(rarelyOpenedWindows, totalHouses))}) dengan kebiasaan jendela jarang dibuka dan ${stuffyAir} rumah (${formatPercentage(calculatePercentage(stuffyAir, totalHouses))}) dengan kondisi udara pengap.`
      );
    }

    if (needsFollowUp > 0) {
      interpretations.push(
        `Masih terdapat ${needsFollowUp} rumah yang memerlukan tindak lanjut (status Belum Ditindaklanjuti atau Dalam Proses) dan ${withComplaints} rumah dengan keluhan penghuni yang perlu dipantau.`
      );
    } else {
      interpretations.push(
        "Seluruh data inspeksi saat ini telah berstatus Selesai ditindaklanjuti."
      );
    }
  }

  return {
    summary: {
      totalHouses,
      limitedVentilation,
      adequateVentilation,
      limitedPercentage,
      adequatePercentage,
      rarelyOpenedWindows,
      stuffyAir,
      withComplaints,
      needsFollowUp,
      lastInspectionDate,
    },
    recentInspections,
    followUpInspections,
    trendByDate: Array.from(dateMap.values()),
    trendByMonth: Array.from(monthMap.values()),
    conditionBreakdown,
    factorSummary,
    interpretations,
  };
}
