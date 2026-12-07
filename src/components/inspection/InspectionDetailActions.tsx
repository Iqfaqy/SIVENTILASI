"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { ArrowLeft, Pencil, Printer, Trash2 } from "lucide-react";
import { deleteInspectionAction } from "@/actions/inspection";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import type { UserRole } from "@/types";

export function InspectionDetailActions({
  id,
  houseNumber,
  userRole,
}: {
  id: string;
  houseNumber: string;
  userRole: UserRole;
}) {
  const router = useRouter();
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const handleDelete = async () => {
    setDeleting(true);
    try {
      const result = await deleteInspectionAction(id);
      if (!result.success) {
        toast.error(result.error ?? "Gagal menghapus data inspeksi.");
        return;
      }
      toast.success(result.message ?? "Data inspeksi berhasil dihapus.");
      router.push("/inspeksi");
      router.refresh();
    } catch {
      toast.error("Terjadi kesalahan saat menghapus data.");
    } finally {
      setDeleting(false);
    }
  };

  return (
    <>
      <div className="no-print flex flex-wrap items-center gap-2.5">
        <Link
          href="/inspeksi"
          className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50"
        >
          <ArrowLeft className="h-4 w-4" />
          Kembali
        </Link>
        <button
          type="button"
          onClick={() => window.print()}
          className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50"
        >
          <Printer className="h-4 w-4" />
          Cetak Detail
        </button>
        <Link
          href={`/inspeksi/${id}/edit`}
          className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2 text-sm font-semibold text-white shadow-xs transition hover:bg-blue-700"
        >
          <Pencil className="h-4 w-4" />
          Edit
        </Link>
        {userRole === "ADMIN" && (
          <button
            type="button"
            onClick={() => setConfirmOpen(true)}
            className="inline-flex items-center gap-2 rounded-xl bg-red-600 px-4 py-2 text-sm font-semibold text-white shadow-xs transition hover:bg-red-700"
          >
            <Trash2 className="h-4 w-4" />
            Hapus
          </button>
        )}
      </div>

      <ConfirmDialog
        open={confirmOpen}
        title="Konfirmasi Hapus Data Inspeksi"
        description={`Apakah Anda yakin ingin menghapus data inspeksi untuk ${houseNumber}? Data yang dihapus tidak dapat dikembalikan.`}
        confirmLabel="Ya, Hapus Data"
        loading={deleting}
        onCancel={() => setConfirmOpen(false)}
        onConfirm={handleDelete}
      />
    </>
  );
}
