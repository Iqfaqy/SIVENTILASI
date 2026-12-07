"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import {
  Info,
  Loader2,
  RotateCcw,
  Save,
  Sparkles,
  X,
} from "lucide-react";
import { inspectionSchema, type InspectionInput } from "@/lib/validations";
import {
  APP_DISCLAIMER,
  generateAutomaticRecommendation,
} from "@/lib/recommendations";
import { toDateInputValue } from "@/lib/utils";
import {
  createInspectionAction,
  updateInspectionAction,
} from "@/actions/inspection";
import type { InspectionWithUser, UserRole } from "@/types";

interface InspectionFormProps {
  mode: "create" | "edit";
  initialData?: InspectionWithUser;
  currentUserId: string;
  currentUserRole: UserRole;
}

export function InspectionForm({
  mode,
  initialData,
  currentUserId,
  currentUserRole,
}: InspectionFormProps) {
  const router = useRouter();
  const [submitting, setSubmitting] = useState(false);
  const [manualRecommendationEdit, setManualRecommendationEdit] = useState(
    mode === "edit"
  );

  const isLimitedEditOnly =
    mode === "edit" &&
    initialData &&
    currentUserRole !== "ADMIN" &&
    initialData.userId !== currentUserId;

  const defaultValues: InspectionInput = initialData
    ? {
        houseNumber: initialData.houseNumber,
        address: initialData.address,
        inspectionDate: toDateInputValue(initialData.inspectionDate),
        ventilationCondition: initialData.ventilationCondition,
        windowCondition: initialData.windowCondition,
        airCondition: initialData.airCondition,
        occupantComplaint: initialData.occupantComplaint,
        officerNotes: initialData.officerNotes ?? "",
        followUpStatus: initialData.followUpStatus,
        recommendation: initialData.recommendation,
      }
    : {
        houseNumber: "",
        address: "",
        inspectionDate: toDateInputValue(new Date()),
        ventilationCondition: "MEMADAI",
        windowCondition: "SERING_DIBUKA",
        airCondition: "TIDAK_PENGAP",
        occupantComplaint: "TIDAK_ADA",
        officerNotes: "",
        followUpStatus: "SELESAI",
        recommendation: generateAutomaticRecommendation({
          ventilationCondition: "MEMADAI",
          windowCondition: "SERING_DIBUKA",
          airCondition: "TIDAK_PENGAP",
        }),
      };

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    reset,
    formState: { errors },
  } = useForm<InspectionInput>({
    resolver: zodResolver(inspectionSchema),
    defaultValues,
  });

  const ventilationCondition = watch("ventilationCondition");
  const windowCondition = watch("windowCondition");
  const airCondition = watch("airCondition");

  // Perbarui rekomendasi otomatis ketika kondisi berubah selama petugas belum menyunting manual
  useEffect(() => {
    if (!manualRecommendationEdit) {
      const autoText = generateAutomaticRecommendation({
        ventilationCondition,
        windowCondition,
        airCondition,
      });
      setValue("recommendation", autoText, { shouldValidate: true });
    }
  }, [
    ventilationCondition,
    windowCondition,
    airCondition,
    manualRecommendationEdit,
    setValue,
  ]);

  const handleApplyAutoRecommendation = () => {
    const autoText = generateAutomaticRecommendation({
      ventilationCondition,
      windowCondition,
      airCondition,
    });
    setValue("recommendation", autoText, { shouldValidate: true });
    setManualRecommendationEdit(false);
    toast.info("Rekomendasi otomatis diterapkan sesuai kondisi pemeriksaan.");
  };

  const handleResetForm = () => {
    reset(defaultValues);
    setManualRecommendationEdit(mode === "edit");
    toast.info("Formulir dikembalikan ke nilai awal.");
  };

  const onSubmit = async (values: InspectionInput) => {
    setSubmitting(true);
    try {
      const result =
        mode === "create"
          ? await createInspectionAction(values)
          : await updateInspectionAction(initialData!.id, values);

      if (!result.success) {
        toast.error(result.error ?? "Gagal menyimpan data inspeksi.");
        return;
      }

      toast.success(result.message ?? "Data inspeksi berhasil disimpan.");
      const targetId = result.data?.id ?? initialData?.id;
      if (targetId) {
        router.push(`/inspeksi/${targetId}`);
      } else {
        router.push("/inspeksi");
      }
      router.refresh();
    } catch {
      toast.error("Terjadi kesalahan jaringan saat menyimpan data.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
      {isLimitedEditOnly && (
        <div className="flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800">
          <Info className="mt-0.5 h-5 w-5 shrink-0 text-amber-600" />
          <p>
            Data inspeksi ini dicatat oleh petugas lain. Sesuai hak akses
            Petugas, Anda dapat memperbarui{" "}
            <strong>Status Tindak Lanjut</strong>,{" "}
            <strong>Catatan Petugas</strong>, dan{" "}
            <strong>Rekomendasi Perbaikan</strong>.
          </p>
        </div>
      )}

      {/* Bagian A: Identitas Rumah */}
      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs sm:p-6">
        <div className="mb-5 border-b border-slate-100 pb-3">
          <h2 className="text-base font-semibold text-slate-900">
            A. Identitas Rumah
          </h2>
          <p className="mt-0.5 text-xs text-slate-500">
            Masukkan identitas rumah dan tanggal pelaksanaan inspeksi.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
          <div>
            <label
              htmlFor="houseNumber"
              className="mb-1.5 block text-sm font-medium text-slate-700"
            >
              Nomor Rumah <span className="text-red-600">*</span>
            </label>
            <input
              id="houseNumber"
              type="text"
              placeholder="Contoh: Rumah 21"
              disabled={Boolean(isLimitedEditOnly)}
              {...register("houseNumber")}
              className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100 disabled:bg-slate-100 disabled:text-slate-500"
            />
            {errors.houseNumber && (
              <p className="mt-1.5 text-xs font-medium text-red-600">
                {errors.houseNumber.message}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="inspectionDate"
              className="mb-1.5 block text-sm font-medium text-slate-700"
            >
              Tanggal Inspeksi <span className="text-red-600">*</span>
            </label>
            <input
              id="inspectionDate"
              type="date"
              disabled={Boolean(isLimitedEditOnly)}
              {...register("inspectionDate")}
              className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100 disabled:bg-slate-100 disabled:text-slate-500"
            />
            {errors.inspectionDate && (
              <p className="mt-1.5 text-xs font-medium text-red-600">
                {errors.inspectionDate.message}
              </p>
            )}
          </div>

          <div className="md:col-span-2">
            <label
              htmlFor="address"
              className="mb-1.5 block text-sm font-medium text-slate-700"
            >
              Alamat Rumah <span className="text-red-600">*</span>
            </label>
            <input
              id="address"
              type="text"
              placeholder="Contoh: Jl. Melati No. 14, Kelurahan Sukamaju"
              disabled={Boolean(isLimitedEditOnly)}
              {...register("address")}
              className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100 disabled:bg-slate-100 disabled:text-slate-500"
            />
            {errors.address && (
              <p className="mt-1.5 text-xs font-medium text-red-600">
                {errors.address.message}
              </p>
            )}
          </div>
        </div>
      </section>

      {/* Bagian B: Pemeriksaan Ventilasi */}
      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs sm:p-6">
        <div className="mb-5 border-b border-slate-100 pb-3">
          <h2 className="text-base font-semibold text-slate-900">
            B. Pemeriksaan Ventilasi
          </h2>
          <p className="mt-0.5 text-xs text-slate-500">
            Catat hasil observasi kondisi ventilasi, jendela, udara dalam rumah,
            dan keluhan penghuni.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
          <div>
            <label
              htmlFor="ventilationCondition"
              className="mb-1.5 block text-sm font-medium text-slate-700"
            >
              Kondisi Ventilasi <span className="text-red-600">*</span>
            </label>
            <select
              id="ventilationCondition"
              disabled={Boolean(isLimitedEditOnly)}
              {...register("ventilationCondition")}
              className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100 disabled:bg-slate-100 disabled:text-slate-500"
            >
              <option value="MEMADAI">Memadai</option>
              <option value="TERBATAS">Terbatas</option>
            </select>
            {errors.ventilationCondition && (
              <p className="mt-1.5 text-xs font-medium text-red-600">
                {errors.ventilationCondition.message}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="windowCondition"
              className="mb-1.5 block text-sm font-medium text-slate-700"
            >
              Kondisi Jendela <span className="text-red-600">*</span>
            </label>
            <select
              id="windowCondition"
              disabled={Boolean(isLimitedEditOnly)}
              {...register("windowCondition")}
              className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100 disabled:bg-slate-100 disabled:text-slate-500"
            >
              <option value="SERING_DIBUKA">Sering dibuka</option>
              <option value="JARANG_DIBUKA">Jarang dibuka</option>
            </select>
            {errors.windowCondition && (
              <p className="mt-1.5 text-xs font-medium text-red-600">
                {errors.windowCondition.message}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="airCondition"
              className="mb-1.5 block text-sm font-medium text-slate-700"
            >
              Kondisi Udara <span className="text-red-600">*</span>
            </label>
            <select
              id="airCondition"
              disabled={Boolean(isLimitedEditOnly)}
              {...register("airCondition")}
              className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100 disabled:bg-slate-100 disabled:text-slate-500"
            >
              <option value="TIDAK_PENGAP">Tidak pengap</option>
              <option value="PENGAP">Pengap</option>
            </select>
            {errors.airCondition && (
              <p className="mt-1.5 text-xs font-medium text-red-600">
                {errors.airCondition.message}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="occupantComplaint"
              className="mb-1.5 block text-sm font-medium text-slate-700"
            >
              Keluhan Penghuni <span className="text-red-600">*</span>
            </label>
            <select
              id="occupantComplaint"
              disabled={Boolean(isLimitedEditOnly)}
              {...register("occupantComplaint")}
              className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100 disabled:bg-slate-100 disabled:text-slate-500"
            >
              <option value="TIDAK_ADA">Tidak ada</option>
              <option value="ADA">Ada</option>
            </select>
            {errors.occupantComplaint && (
              <p className="mt-1.5 text-xs font-medium text-red-600">
                {errors.occupantComplaint.message}
              </p>
            )}
          </div>

          <div className="md:col-span-2">
            <label
              htmlFor="officerNotes"
              className="mb-1.5 block text-sm font-medium text-slate-700"
            >
              Catatan Petugas (Opsional)
            </label>
            <textarea
              id="officerNotes"
              rows={3}
              placeholder="Tambahkan keterangan tambahan hasil observasi lapangan..."
              {...register("officerNotes")}
              className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
            />
            {errors.officerNotes && (
              <p className="mt-1.5 text-xs font-medium text-red-600">
                {errors.officerNotes.message}
              </p>
            )}
          </div>
        </div>
      </section>

      {/* Bagian C: Tindak Lanjut & Rekomendasi */}
      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs sm:p-6">
        <div className="mb-5 border-b border-slate-100 pb-3">
          <h2 className="text-base font-semibold text-slate-900">
            C. Tindak Lanjut & Rekomendasi
          </h2>
          <p className="mt-0.5 text-xs text-slate-500">
            Rekomendasi otomatis dihasilkan sesuai kondisi pemeriksaan dan dapat
            disesuaikan oleh petugas.
          </p>
        </div>

        <div className="space-y-5">
          <div className="max-w-md">
            <label
              htmlFor="followUpStatus"
              className="mb-1.5 block text-sm font-medium text-slate-700"
            >
              Status Tindak Lanjut <span className="text-red-600">*</span>
            </label>
            <select
              id="followUpStatus"
              {...register("followUpStatus")}
              className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
            >
              <option value="BELUM_DITINDAKLANJUTI">
                Belum Ditindaklanjuti
              </option>
              <option value="DALAM_PROSES">Dalam Proses</option>
              <option value="SELESAI">Selesai</option>
            </select>
            {errors.followUpStatus && (
              <p className="mt-1.5 text-xs font-medium text-red-600">
                {errors.followUpStatus.message}
              </p>
            )}
          </div>

          <div>
            <div className="mb-1.5 flex flex-wrap items-center justify-between gap-2">
              <label
                htmlFor="recommendation"
                className="block text-sm font-medium text-slate-700"
              >
                Rekomendasi Perbaikan{" "}
                {ventilationCondition === "TERBATAS" && (
                  <span className="text-red-600">* (Wajib jika terbatas)</span>
                )}
              </label>
              <button
                type="button"
                onClick={handleApplyAutoRecommendation}
                className="inline-flex items-center gap-1.5 rounded-lg border border-blue-200 bg-blue-50 px-3 py-1.5 text-xs font-semibold text-blue-700 transition hover:bg-blue-100"
              >
                <Sparkles className="h-3.5 w-3.5" />
                Terapkan Rekomendasi Otomatis
              </button>
            </div>
            <textarea
              id="recommendation"
              rows={4}
              placeholder="Tuliskan rekomendasi perbaikan atau edukasi bagi penghuni..."
              {...register("recommendation", {
                onChange: () => setManualRecommendationEdit(true),
              })}
              className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
            />
            {errors.recommendation && (
              <p className="mt-1.5 text-xs font-medium text-red-600">
                {errors.recommendation.message}
              </p>
            )}
          </div>

          <div className="flex items-start gap-2.5 rounded-xl bg-slate-50 p-3.5 text-xs leading-relaxed text-slate-600">
            <Info className="mt-0.5 h-4 w-4 shrink-0 text-blue-600" />
            <p>{APP_DISCLAIMER}</p>
          </div>
        </div>
      </section>

      {/* Tombol Aksi */}
      <div className="flex flex-wrap items-center justify-end gap-3">
        <button
          type="button"
          onClick={() => router.back()}
          disabled={submitting}
          className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 transition hover:bg-slate-50 disabled:opacity-50"
        >
          <X className="h-4 w-4" />
          Batal
        </button>
        <button
          type="button"
          onClick={handleResetForm}
          disabled={submitting}
          className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 transition hover:bg-slate-50 disabled:opacity-50"
        >
          <RotateCcw className="h-4 w-4" />
          Reset
        </button>
        <button
          type="submit"
          disabled={submitting}
          className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700 disabled:opacity-60"
        >
          {submitting ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <Save className="h-4 w-4" />
          )}
          {mode === "create" ? "Simpan Inspeksi" : "Simpan Perubahan"}
        </button>
      </div>
    </form>
  );
}
