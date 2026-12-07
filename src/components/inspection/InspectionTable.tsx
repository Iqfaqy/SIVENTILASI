"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import {
  ArrowUpDown,
  ChevronLeft,
  ChevronRight,
  ClipboardList,
  Eye,
  Filter,
  Pencil,
  RotateCcw,
  Search,
  Trash2,
} from "lucide-react";
import { deleteInspectionAction } from "@/actions/inspection";
import {
  AirBadge,
  ComplaintBadge,
  FollowUpBadge,
  VentilationBadge,
  WindowBadge,
} from "@/components/ui/Badge";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { EmptyState } from "@/components/ui/EmptyState";
import { formatTanggalIndonesia } from "@/lib/utils";
import type { InspectionWithUser, UserRole } from "@/types";

interface InspectionTableProps {
  items: InspectionWithUser[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
  userRole: UserRole;
  filters: {
    search: string;
    ventilation: string;
    followUp: string;
    dateFrom: string;
    dateTo: string;
    sortBy: string;
    sortOrder: string;
  };
}

export function InspectionTable({
  items,
  total,
  page,
  pageSize,
  totalPages,
  userRole,
  filters,
}: InspectionTableProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  const [search, setSearch] = useState(filters.search);
  const [ventilation, setVentilation] = useState(filters.ventilation);
  const [followUp, setFollowUp] = useState(filters.followUp);
  const [dateFrom, setDateFrom] = useState(filters.dateFrom);
  const [dateTo, setDateTo] = useState(filters.dateTo);

  const [deleteTarget, setDeleteTarget] = useState<InspectionWithUser | null>(
    null
  );
  const [deleting, setDeleting] = useState(false);

  const navigateWithParams = (overrides: Record<string, string | number>) => {
    const params = new URLSearchParams();
    const merged: Record<string, string> = {
      search: String(overrides.search ?? search),
      ventilation: String(overrides.ventilation ?? ventilation),
      followUp: String(overrides.followUp ?? followUp),
      dateFrom: String(overrides.dateFrom ?? dateFrom),
      dateTo: String(overrides.dateTo ?? dateTo),
      sortBy: String(overrides.sortBy ?? filters.sortBy),
      sortOrder: String(overrides.sortOrder ?? filters.sortOrder),
      page: String(overrides.page ?? 1),
    };

    Object.entries(merged).forEach(([key, value]) => {
      if (value && value !== "ALL" && !(key === "page" && value === "1")) {
        params.set(key, value);
      }
    });

    startTransition(() => {
      router.push(`/inspeksi?${params.toString()}`);
    });
  };

  const handleApplyFilters = (e: React.FormEvent) => {
    e.preventDefault();
    navigateWithParams({ page: 1 });
  };

  const handleResetFilters = () => {
    setSearch("");
    setVentilation("ALL");
    setFollowUp("ALL");
    setDateFrom("");
    setDateTo("");
    startTransition(() => {
      router.push("/inspeksi");
    });
  };

  const handleSort = (column: string) => {
    const nextOrder =
      filters.sortBy === column && filters.sortOrder === "desc"
        ? "asc"
        : "desc";
    navigateWithParams({ sortBy: column, sortOrder: nextOrder, page: 1 });
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      const result = await deleteInspectionAction(deleteTarget.id);
      if (!result.success) {
        toast.error(result.error ?? "Gagal menghapus data inspeksi.");
        return;
      }
      toast.success(result.message ?? "Data inspeksi berhasil dihapus.");
      setDeleteTarget(null);
      router.refresh();
    } catch {
      toast.error("Terjadi kesalahan saat menghapus data.");
    } finally {
      setDeleting(false);
    }
  };

  const startIndex = (page - 1) * pageSize;

  return (
    <div className="space-y-5">
      {/* Panel Pencarian & Filter */}
      <form
        onSubmit={handleApplyFilters}
        className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs sm:p-5"
      >
        <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-6">
          <div className="lg:col-span-2">
            <label
              htmlFor="search-input"
              className="mb-1 block text-xs font-medium text-slate-600"
            >
              Cari Nomor Rumah / Alamat
            </label>
            <div className="relative">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                id="search-input"
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Cari rumah atau alamat..."
                className="w-full rounded-xl border border-slate-300 bg-white py-2 pl-9 pr-3 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="filter-ventilation"
              className="mb-1 block text-xs font-medium text-slate-600"
            >
              Kondisi Ventilasi
            </label>
            <select
              id="filter-ventilation"
              value={ventilation}
              onChange={(e) => setVentilation(e.target.value)}
              className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
            >
              <option value="ALL">Semua Kondisi</option>
              <option value="TERBATAS">Ventilasi Terbatas</option>
              <option value="MEMADAI">Ventilasi Memadai</option>
            </select>
          </div>

          <div>
            <label
              htmlFor="filter-followup"
              className="mb-1 block text-xs font-medium text-slate-600"
            >
              Status Tindak Lanjut
            </label>
            <select
              id="filter-followup"
              value={followUp}
              onChange={(e) => setFollowUp(e.target.value)}
              className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
            >
              <option value="ALL">Semua Status</option>
              <option value="BELUM_DITINDAKLANJUTI">
                Belum Ditindaklanjuti
              </option>
              <option value="DALAM_PROSES">Dalam Proses</option>
              <option value="SELESAI">Selesai</option>
            </select>
          </div>

          <div>
            <label
              htmlFor="filter-date-from"
              className="mb-1 block text-xs font-medium text-slate-600"
            >
              Dari Tanggal
            </label>
            <input
              id="filter-date-from"
              type="date"
              value={dateFrom}
              onChange={(e) => setDateFrom(e.target.value)}
              className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
            />
          </div>

          <div>
            <label
              htmlFor="filter-date-to"
              className="mb-1 block text-xs font-medium text-slate-600"
            >
              Sampai Tanggal
            </label>
            <input
              id="filter-date-to"
              type="date"
              value={dateTo}
              onChange={(e) => setDateTo(e.target.value)}
              className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
            />
          </div>
        </div>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-3">
          <p className="text-xs text-slate-500">
            Menampilkan{" "}
            <span className="font-semibold text-slate-800">{items.length}</span>{" "}
            dari <span className="font-semibold text-slate-800">{total}</span>{" "}
            data inspeksi
            {isPending && " • Memuat data..."}
          </p>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleResetFilters}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 transition hover:bg-slate-50"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Reset Filter
            </button>
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-3.5 py-1.5 text-xs font-semibold text-white transition hover:bg-blue-700"
            >
              <Filter className="h-3.5 w-3.5" />
              Terapkan Filter
            </button>
          </div>
        </div>
      </form>

      {/* Tabel Data atau Empty State */}
      {items.length === 0 ? (
        <EmptyState
          icon={ClipboardList}
          title="Belum ada data inspeksi yang sesuai"
          description="Data inspeksi masih kosong atau tidak ada data yang cocok dengan kata kunci dan filter yang dipilih."
          actionLabel="Tambah Inspeksi Baru"
          actionHref="/inspeksi/tambah"
        />
      ) : (
        <>
          {/* Tampilan Tabel Desktop / Tablet */}
          <div className="hidden overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs md:block">
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-slate-200 text-left text-sm">
                <thead className="bg-slate-50 text-xs font-semibold uppercase tracking-wider text-slate-600">
                  <tr>
                    <th className="px-4 py-3.5">No</th>
                    <th className="px-4 py-3.5">
                      <button
                        type="button"
                        onClick={() => handleSort("houseNumber")}
                        className="inline-flex items-center gap-1 hover:text-blue-600"
                      >
                        Nomor Rumah
                        <ArrowUpDown className="h-3.5 w-3.5" />
                      </button>
                    </th>
                    <th className="px-4 py-3.5">Alamat</th>
                    <th className="px-4 py-3.5">
                      <button
                        type="button"
                        onClick={() => handleSort("inspectionDate")}
                        className="inline-flex items-center gap-1 hover:text-blue-600"
                      >
                        Tanggal Inspeksi
                        <ArrowUpDown className="h-3.5 w-3.5" />
                      </button>
                    </th>
                    <th className="px-4 py-3.5">
                      <button
                        type="button"
                        onClick={() => handleSort("ventilationCondition")}
                        className="inline-flex items-center gap-1 hover:text-blue-600"
                      >
                        Kondisi Ventilasi
                        <ArrowUpDown className="h-3.5 w-3.5" />
                      </button>
                    </th>
                    <th className="px-4 py-3.5">Kondisi Jendela</th>
                    <th className="px-4 py-3.5">Kondisi Udara</th>
                    <th className="px-4 py-3.5">Keluhan Penghuni</th>
                    <th className="px-4 py-3.5">
                      <button
                        type="button"
                        onClick={() => handleSort("followUpStatus")}
                        className="inline-flex items-center gap-1 hover:text-blue-600"
                      >
                        Status Tindak Lanjut
                        <ArrowUpDown className="h-3.5 w-3.5" />
                      </button>
                    </th>
                    <th className="px-4 py-3.5 text-right">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 bg-white">
                  {items.map((item, idx) => (
                    <tr
                      key={item.id}
                      className="transition hover:bg-slate-50/80"
                    >
                      <td className="whitespace-nowrap px-4 py-3.5 font-medium text-slate-500">
                        {startIndex + idx + 1}
                      </td>
                      <td className="whitespace-nowrap px-4 py-3.5 font-semibold text-slate-900">
                        {item.houseNumber}
                      </td>
                      <td className="max-w-[220px] truncate px-4 py-3.5 text-slate-600">
                        <span title={item.address}>{item.address}</span>
                      </td>
                      <td className="whitespace-nowrap px-4 py-3.5 text-slate-600">
                        {formatTanggalIndonesia(
                          item.inspectionDate,
                          "dd MMM yyyy"
                        )}
                      </td>
                      <td className="whitespace-nowrap px-4 py-3.5">
                        <VentilationBadge value={item.ventilationCondition} />
                      </td>
                      <td className="whitespace-nowrap px-4 py-3.5">
                        <WindowBadge value={item.windowCondition} />
                      </td>
                      <td className="whitespace-nowrap px-4 py-3.5">
                        <AirBadge value={item.airCondition} />
                      </td>
                      <td className="whitespace-nowrap px-4 py-3.5">
                        <ComplaintBadge value={item.occupantComplaint} />
                      </td>
                      <td className="whitespace-nowrap px-4 py-3.5">
                        <FollowUpBadge value={item.followUpStatus} />
                      </td>
                      <td className="whitespace-nowrap px-4 py-3.5 text-right">
                        <div className="inline-flex items-center justify-end gap-1.5">
                          <Link
                            href={`/inspeksi/${item.id}`}
                            title="Lihat Detail"
                            className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 text-slate-600 transition hover:border-blue-200 hover:bg-blue-50 hover:text-blue-600"
                          >
                            <Eye className="h-4 w-4" />
                          </Link>
                          <Link
                            href={`/inspeksi/${item.id}/edit`}
                            title="Edit Data"
                            className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 text-slate-600 transition hover:border-amber-200 hover:bg-amber-50 hover:text-amber-700"
                          >
                            <Pencil className="h-4 w-4" />
                          </Link>
                          {userRole === "ADMIN" && (
                            <button
                              type="button"
                              title="Hapus Data"
                              onClick={() => setDeleteTarget(item)}
                              className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 text-red-600 transition hover:border-red-200 hover:bg-red-50"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Tampilan Kartu Responsif Smartphone */}
          <div className="space-y-3 md:hidden">
            {items.map((item, idx) => (
              <div
                key={item.id}
                className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <span className="text-xs font-medium text-slate-400">
                      #{startIndex + idx + 1} •{" "}
                      {formatTanggalIndonesia(
                        item.inspectionDate,
                        "dd MMM yyyy"
                      )}
                    </span>
                    <h3 className="mt-0.5 text-base font-bold text-slate-900">
                      {item.houseNumber}
                    </h3>
                    <p className="text-xs text-slate-600">{item.address}</p>
                  </div>
                  <VentilationBadge value={item.ventilationCondition} />
                </div>

                <div className="mt-3 flex flex-wrap gap-1.5 border-t border-slate-100 pt-3">
                  <WindowBadge value={item.windowCondition} />
                  <AirBadge value={item.airCondition} />
                  <ComplaintBadge value={item.occupantComplaint} />
                  <FollowUpBadge value={item.followUpStatus} />
                </div>

                <div className="mt-3 flex items-center justify-end gap-2 border-t border-slate-100 pt-3">
                  <Link
                    href={`/inspeksi/${item.id}`}
                    className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
                  >
                    <Eye className="h-3.5 w-3.5" />
                    Detail
                  </Link>
                  <Link
                    href={`/inspeksi/${item.id}/edit`}
                    className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
                  >
                    <Pencil className="h-3.5 w-3.5" />
                    Edit
                  </Link>
                  {userRole === "ADMIN" && (
                    <button
                      type="button"
                      onClick={() => setDeleteTarget(item)}
                      className="inline-flex items-center gap-1 rounded-lg border border-red-200 bg-red-50 px-3 py-1.5 text-xs font-medium text-red-700"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      Hapus
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>

          {/* Pagination */}
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm">
            <span className="text-xs text-slate-500">
              Halaman <strong className="text-slate-800">{page}</strong> dari{" "}
              <strong className="text-slate-800">{totalPages}</strong>
            </span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={page <= 1}
                onClick={() => navigateWithParams({ page: page - 1 })}
                className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
              >
                <ChevronLeft className="h-4 w-4" />
                Sebelumnya
              </button>
              <button
                type="button"
                disabled={page >= totalPages}
                onClick={() => navigateWithParams({ page: page + 1 })}
                className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
              >
                Berikutnya
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        </>
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Konfirmasi Hapus Data Inspeksi"
        description={`Apakah Anda yakin ingin menghapus data inspeksi untuk ${deleteTarget?.houseNumber ?? "rumah ini"}? Tindakan ini tidak dapat dibatalkan.`}
        confirmLabel="Ya, Hapus Data"
        loading={deleting}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={handleConfirmDelete}
      />
    </div>
  );
}
