import { notFound, redirect } from "next/navigation";
import {
  CheckCircle2,
  ClipboardCheck,
  Home,
  Info,
  Lightbulb,
  UserCheck,
} from "lucide-react";
import { getCurrentUser } from "@/lib/auth";
import { getInspectionById } from "@/actions/inspection";
import { InspectionDetailActions } from "@/components/inspection/InspectionDetailActions";
import {
  AirBadge,
  ComplaintBadge,
  FollowUpBadge,
  VentilationBadge,
  WindowBadge,
} from "@/components/ui/Badge";
import {
  APP_DISCLAIMER,
  getStructuredRecommendations,
} from "@/lib/recommendations";
import { formatTanggalIndonesia, ROLE_LABELS } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function DetailInspeksiPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const [user, { id }] = await Promise.all([getCurrentUser(), params]);
  if (!user) {
    redirect("/login");
  }

  const inspection = await getInspectionById(id);
  if (!inspection) {
    notFound();
  }

  const structuredRules = getStructuredRecommendations({
    ventilationCondition: inspection.ventilationCondition,
    windowCondition: inspection.windowCondition,
    airCondition: inspection.airCondition,
  });

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-blue-600">
            Detail Hasil Inspeksi Rumah
          </p>
          <h1 className="mt-1 text-2xl font-bold text-slate-900">
            {inspection.houseNumber}
          </h1>
          <p className="mt-0.5 text-xs text-slate-500">
            ID Inspeksi:{" "}
            <span className="font-mono text-slate-700">{inspection.id}</span>
          </p>
        </div>

        <InspectionDetailActions
          id={inspection.id}
          houseNumber={inspection.houseNumber}
          userRole={user.role}
        />
      </div>

      {/* Konten Utama (Siap Cetak) */}
      <div className="print-container space-y-6 rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
        {/* Identitas Rumah */}
        <div className="border-b border-slate-100 pb-5">
          <div className="mb-4 flex items-center gap-2 text-sm font-semibold text-slate-900">
            <Home className="h-4 w-4 text-blue-600" />
            Identitas Rumah & Waktu Pemeriksaan
          </div>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <p className="text-xs text-slate-500">ID Inspeksi</p>
              <p className="mt-0.5 font-mono text-sm font-medium text-slate-900">
                {inspection.id}
              </p>
            </div>
            <div>
              <p className="text-xs text-slate-500">Tanggal Pemeriksaan</p>
              <p className="mt-0.5 text-sm font-semibold text-slate-900">
                {formatTanggalIndonesia(inspection.inspectionDate)}
              </p>
            </div>
            <div>
              <p className="text-xs text-slate-500">Nomor Rumah</p>
              <p className="mt-0.5 text-sm font-semibold text-slate-900">
                {inspection.houseNumber}
              </p>
            </div>
            <div>
              <p className="text-xs text-slate-500">Status Tindak Lanjut</p>
              <div className="mt-1">
                <FollowUpBadge value={inspection.followUpStatus} />
              </div>
            </div>
            <div className="sm:col-span-2">
              <p className="text-xs text-slate-500">Alamat Lengkap</p>
              <p className="mt-0.5 text-sm text-slate-900">
                {inspection.address}
              </p>
            </div>
          </div>
        </div>

        {/* Parameter Pemeriksaan */}
        <div className="border-b border-slate-100 pb-5">
          <div className="mb-4 flex items-center gap-2 text-sm font-semibold text-slate-900">
            <ClipboardCheck className="h-4 w-4 text-blue-600" />
            Hasil Pemeriksaan Kondisi Ventilasi
          </div>
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
            <div className="rounded-xl bg-slate-50 p-3.5">
              <p className="text-xs text-slate-500">Kondisi Ventilasi</p>
              <div className="mt-2">
                <VentilationBadge value={inspection.ventilationCondition} />
              </div>
            </div>
            <div className="rounded-xl bg-slate-50 p-3.5">
              <p className="text-xs text-slate-500">Kondisi Jendela</p>
              <div className="mt-2">
                <WindowBadge value={inspection.windowCondition} />
              </div>
            </div>
            <div className="rounded-xl bg-slate-50 p-3.5">
              <p className="text-xs text-slate-500">Kondisi Udara</p>
              <div className="mt-2">
                <AirBadge value={inspection.airCondition} />
              </div>
            </div>
            <div className="rounded-xl bg-slate-50 p-3.5">
              <p className="text-xs text-slate-500">Keluhan Penghuni</p>
              <div className="mt-2">
                <ComplaintBadge value={inspection.occupantComplaint} />
              </div>
            </div>
          </div>

          <div className="mt-4 rounded-xl border border-slate-100 bg-slate-50/70 p-4">
            <p className="text-xs font-semibold text-slate-600">
              Catatan Petugas
            </p>
            <p className="mt-1 text-sm leading-relaxed text-slate-800">
              {inspection.officerNotes || "Tidak ada catatan tambahan petugas."}
            </p>
          </div>
        </div>

        {/* Rekomendasi Tercatat & Sistem Rekomendasi Otomatis */}
        <div className="space-y-4">
          <div className="flex items-center gap-2 text-sm font-semibold text-slate-900">
            <Lightbulb className="h-4 w-4 text-amber-500" />
            Rekomendasi Perbaikan & Tindak Lanjut
          </div>

          <div className="rounded-xl border border-blue-200 bg-blue-50/60 p-4">
            <p className="text-xs font-semibold uppercase tracking-wide text-blue-700">
              Rekomendasi Petugas / Tersimpan
            </p>
            <p className="mt-1.5 text-sm leading-relaxed text-slate-800">
              {inspection.recommendation}
            </p>
          </div>

          {/* Panduan Langkah Sistem Rekomendasi Otomatis */}
          <div className="space-y-3">
            <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
              Panduan Langkah Rekomendasi Sistem
            </p>
            <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
              {structuredRules.map((rule, index) => (
                <div
                  key={index}
                  className="rounded-xl border border-slate-200 bg-white p-4"
                >
                  <p className="text-sm font-semibold text-slate-900">
                    {rule.title}
                  </p>
                  <p className="mt-1 text-xs text-slate-500">{rule.summary}</p>
                  <ul className="mt-2.5 space-y-1.5">
                    {rule.actions.map((act, idx) => (
                      <li
                        key={idx}
                        className="flex items-start gap-2 text-xs text-slate-700"
                      >
                        <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-blue-600" />
                        <span>{act}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </div>

          <div className="flex items-start gap-2 rounded-xl bg-slate-50 p-3.5 text-xs text-slate-600">
            <Info className="mt-0.5 h-4 w-4 shrink-0 text-blue-600" />
            <p>{APP_DISCLAIMER}</p>
          </div>
        </div>

        {/* Metadata Petugas */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-4 text-xs text-slate-500">
          <span className="inline-flex items-center gap-1.5">
            <UserCheck className="h-3.5 w-3.5 text-slate-400" />
            Dicatat oleh:{" "}
            <strong className="text-slate-700">{inspection.user.name}</strong> (
            {ROLE_LABELS[inspection.user.role]})
          </span>
          <span>
            Terakhir diperbarui:{" "}
            {formatTanggalIndonesia(inspection.updatedAt, "dd MMM yyyy, HH:mm")}
          </span>
        </div>
      </div>
    </div>
  );
}
