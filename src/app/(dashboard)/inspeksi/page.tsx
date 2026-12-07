import Link from "next/link";
import { Plus } from "lucide-react";
import { getCurrentUser } from "@/lib/auth";
import { getInspections } from "@/actions/inspection";
import { InspectionTable } from "@/components/inspection/InspectionTable";
import type { FollowUpStatus, VentilationCondition } from "@/types";

export const dynamic = "force-dynamic";

interface PageProps {
  searchParams: Promise<{
    search?: string;
    ventilation?: string;
    followUp?: string;
    dateFrom?: string;
    dateTo?: string;
    sortBy?: string;
    sortOrder?: string;
    page?: string;
  }>;
}

export default async function InspeksiPage({ searchParams }: PageProps) {
  const [user, resolvedParams] = await Promise.all([
    getCurrentUser(),
    searchParams,
  ]);

  const search = resolvedParams.search ?? "";
  const ventilation = (resolvedParams.ventilation ?? "ALL") as
    | VentilationCondition
    | "ALL";
  const followUp = (resolvedParams.followUp ?? "ALL") as
    | FollowUpStatus
    | "ALL";
  const dateFrom = resolvedParams.dateFrom ?? "";
  const dateTo = resolvedParams.dateTo ?? "";
  const sortBy = (resolvedParams.sortBy ?? "inspectionDate") as
    | "inspectionDate"
    | "houseNumber"
    | "ventilationCondition"
    | "followUpStatus"
    | "createdAt";
  const sortOrder = (resolvedParams.sortOrder === "asc" ? "asc" : "desc") as
    | "asc"
    | "desc";
  const page = Math.max(1, Number(resolvedParams.page) || 1);

  const result = await getInspections({
    search,
    ventilation,
    followUp,
    dateFrom,
    dateTo,
    sortBy,
    sortOrder,
    page,
    pageSize: 10,
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            Data Inspeksi Ventilasi Rumah
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Kelola seluruh catatan hasil pemeriksaan kondisi ventilasi rumah.
          </p>
        </div>
        <Link
          href="/inspeksi/tambah"
          className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700"
        >
          <Plus className="h-4 w-4" />
          Tambah Inspeksi
        </Link>
      </div>

      <InspectionTable
        items={result.items}
        total={result.total}
        page={result.page}
        pageSize={result.pageSize}
        totalPages={result.totalPages}
        userRole={user?.role ?? "PETUGAS"}
        filters={{
          search,
          ventilation,
          followUp,
          dateFrom,
          dateTo,
          sortBy,
          sortOrder,
        }}
      />
    </div>
  );
}
