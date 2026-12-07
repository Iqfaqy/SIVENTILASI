"use client";

import { useState } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  ArrowRight,
  CalendarClock,
  CheckCircle2,
  ClipboardCheck,
  Home,
  Info,
  Percent,
  Plus,
} from "lucide-react";
import type { DashboardDataResult } from "@/actions/dashboard";
import {
  ConditionBarChart,
  ConditionPieChart,
  InspectionTrendChart,
} from "@/components/charts/VentilationCharts";
import { FollowUpBadge, VentilationBadge } from "@/components/ui/Badge";
import { StatCard } from "@/components/ui/StatCard";
import { APP_DISCLAIMER } from "@/lib/recommendations";
import { formatPercentage, formatTanggalIndonesia } from "@/lib/utils";

export function DashboardClient({ data }: { data: DashboardDataResult }) {
  const [trendMode, setTrendMode] = useState<"date" | "month">("date");
  const { summary, recentInspections, followUpInspections } = data;

  return (
    <div className="space-y-6">
      {/* Header Halaman */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            Dashboard Pemantauan Ventilasi
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Ringkasan kondisi ventilasi rumah berdasarkan data inspeksi aktual
            di database.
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

      {/* A. Kartu Statistik (2 kolom di HP, 4 di desktop) */}
      <div className="grid grid-cols-2 gap-4 xl:grid-cols-4">
        <StatCard
          title="Total Rumah Diperiksa"
          value={summary.totalHouses}
          subtitle={
            summary.lastInspectionDate
              ? `Terakhir: ${formatTanggalIndonesia(summary.lastInspectionDate, "dd MMM yyyy")}`
              : "Belum ada inspeksi"
          }
          icon={Home}
          tone="blue"
        />
        <StatCard
          title="Ventilasi Terbatas"
          value={summary.limitedVentilation}
          subtitle={`${summary.needsFollowUp} rumah perlu tindak lanjut`}
          icon={AlertTriangle}
          tone="red"
        />
        <StatCard
          title="Ventilasi Memadai"
          value={summary.adequateVentilation}
          subtitle={`${formatPercentage(summary.adequatePercentage)} dari total rumah`}
          icon={CheckCircle2}
          tone="green"
        />
        <StatCard
          title="Persentase Terbatas"
          value={formatPercentage(summary.limitedPercentage)}
          subtitle="Rasio rumah ventilasi terbatas"
          icon={Percent}
          tone="amber"
        />
      </div>

      {/* B. Grafik Inspeksi (Recharts) */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
          <div className="mb-4">
            <h2 className="text-base font-semibold text-slate-900">
              Jumlah Rumah Berdasarkan Kondisi Ventilasi
            </h2>
            <p className="text-xs text-slate-500">
              Perbandingan jumlah rumah kategori Terbatas dan Memadai.
            </p>
          </div>
          <ConditionBarChart data={data.conditionBreakdown} />
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
          <div className="mb-4">
            <h2 className="text-base font-semibold text-slate-900">
              Proporsi Kondisi Ventilasi Rumah
            </h2>
            <p className="text-xs text-slate-500">
              Persentase perbandingan rumah dengan ventilasi terbatas dan
              memadai.
            </p>
          </div>
          <ConditionPieChart data={data.conditionBreakdown} />
        </div>
      </div>

      {/* Grafik Tren Waktu Inspeksi */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-base font-semibold text-slate-900">
              Tren Jumlah Inspeksi Berdasarkan Waktu
            </h2>
            <p className="text-xs text-slate-500">
              Pergerakan pencatatan inspeksi berdasarkan tanggal atau bulan.
            </p>
          </div>
          <div className="inline-flex rounded-xl border border-slate-200 bg-slate-50 p-1">
            <button
              type="button"
              onClick={() => setTrendMode("date")}
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                trendMode === "date"
                  ? "bg-white text-blue-600 shadow-2xs"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              Per Tanggal
            </button>
            <button
              type="button"
              onClick={() => setTrendMode("month")}
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                trendMode === "month"
                  ? "bg-white text-blue-600 shadow-2xs"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              Per Bulan
            </button>
          </div>
        </div>
        <InspectionTrendChart
          data={trendMode === "date" ? data.trendByDate : data.trendByMonth}
        />
      </div>

      {/* C. Informasi Tambahan */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
        {/* Inspeksi Terbaru */}
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs xl:col-span-1">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-base font-semibold text-slate-900">
              Inspeksi Terbaru
            </h2>
            <Link
              href="/inspeksi"
              className="inline-flex items-center gap-1 text-xs font-semibold text-blue-600 hover:underline"
            >
              Lihat semua
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
          {recentInspections.length === 0 ? (
            <p className="py-6 text-center text-xs text-slate-500">
              Belum ada catatan inspeksi.
            </p>
          ) : (
            <div className="space-y-3">
              {recentInspections.map((item) => (
                <Link
                  key={item.id}
                  href={`/inspeksi/${item.id}`}
                  className="flex items-center justify-between gap-3 rounded-xl border border-slate-100 p-3 transition hover:border-blue-200 hover:bg-blue-50/40"
                >
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-slate-900">
                      {item.houseNumber}
                    </p>
                    <p className="truncate text-xs text-slate-500">
                      {formatTanggalIndonesia(
                        item.inspectionDate,
                        "dd MMM yyyy"
                      )}
                    </p>
                  </div>
                  <VentilationBadge value={item.ventilationCondition} />
                </Link>
              ))}
            </div>
          )}
        </div>

        {/* Rumah Membutuhkan Tindak Lanjut */}
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs xl:col-span-1">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-base font-semibold text-slate-900">
              Perlu Tindak Lanjut
            </h2>
            <span className="rounded-full bg-red-50 px-2.5 py-0.5 text-xs font-semibold text-red-700">
              {summary.needsFollowUp} rumah
            </span>
          </div>
          {followUpInspections.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-6 text-center">
              <ClipboardCheck className="h-8 w-8 text-green-600" />
              <p className="mt-2 text-xs text-slate-600">
                Tidak ada rumah yang tertunda tindak lanjutnya.
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {followUpInspections.map((item) => (
                <Link
                  key={item.id}
                  href={`/inspeksi/${item.id}`}
                  className="flex items-center justify-between gap-3 rounded-xl border border-slate-100 p-3 transition hover:border-amber-200 hover:bg-amber-50/40"
                >
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-slate-900">
                      {item.houseNumber}
                    </p>
                    <p className="truncate text-xs text-slate-500">
                      {item.address}
                    </p>
                  </div>
                  <FollowUpBadge value={item.followUpStatus} />
                </Link>
              ))}
            </div>
          )}
        </div>

        {/* Ringkasan Kondisi & Tanggal Terakhir */}
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs xl:col-span-1">
          <h2 className="text-base font-semibold text-slate-900">
            Ringkasan Kondisi Ventilasi
          </h2>
          <p className="mt-1 text-xs text-slate-500">
            Rekap indikator observasi dari seluruh rumah terdata.
          </p>

          <div className="mt-4 space-y-3">
            <div className="flex items-center justify-between rounded-xl bg-slate-50 px-3.5 py-2.5 text-xs">
              <span className="flex items-center gap-2 font-medium text-slate-600">
                <CalendarClock className="h-4 w-4 text-blue-600" />
                Tanggal Inspeksi Terakhir
              </span>
              <span className="font-semibold text-slate-900">
                {summary.lastInspectionDate
                  ? formatTanggalIndonesia(summary.lastInspectionDate)
                  : "Belum ada data"}
              </span>
            </div>

            <div className="flex items-center justify-between rounded-xl bg-slate-50 px-3.5 py-2.5 text-xs">
              <span className="font-medium text-slate-600">
                Jendela Jarang Dibuka
              </span>
              <span className="font-semibold text-amber-700">
                {summary.rarelyOpenedWindows} rumah
              </span>
            </div>

            <div className="flex items-center justify-between rounded-xl bg-slate-50 px-3.5 py-2.5 text-xs">
              <span className="font-medium text-slate-600">
                Kondisi Udara Pengap
              </span>
              <span className="font-semibold text-red-700">
                {summary.stuffyAir} rumah
              </span>
            </div>

            <div className="flex items-center justify-between rounded-xl bg-slate-50 px-3.5 py-2.5 text-xs">
              <span className="font-medium text-slate-600">
                Keluhan Penghuni (Ada)
              </span>
              <span className="font-semibold text-slate-900">
                {summary.withComplaints} rumah
              </span>
            </div>
          </div>

          <div className="mt-4 flex items-start gap-2 rounded-xl border border-blue-100 bg-blue-50/70 p-3 text-[11px] leading-relaxed text-slate-600">
            <Info className="mt-0.5 h-4 w-4 shrink-0 text-blue-600" />
            <p>{APP_DISCLAIMER}</p>
          </div>
        </div>
      </div>
    </div>
  );
}
