"use client";

import { useState } from "react";
import {
  AlertTriangle,
  BarChart3,
  CheckCircle2,
  DoorClosed,
  Home,
  Info,
  MessageSquareWarning,
  Percent,
  Wind,
} from "lucide-react";
import type { DashboardDataResult } from "@/actions/dashboard";
import {
  ConditionBarChart,
  ConditionPieChart,
  InspectionTrendChart,
} from "@/components/charts/VentilationCharts";
import { EmptyState } from "@/components/ui/EmptyState";
import { StatCard } from "@/components/ui/StatCard";
import { APP_DISCLAIMER } from "@/lib/recommendations";
import { formatPercentage } from "@/lib/utils";

export function AnalysisClient({ data }: { data: DashboardDataResult }) {
  const [trendMode, setTrendMode] = useState<"date" | "month">("date");
  const { summary, factorSummary, interpretations } = data;

  if (summary.totalHouses === 0) {
    return (
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            Analisis Kondisi Ventilasi
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Evaluasi statistik dan interpretasi otomatis berdasarkan data
            inspeksi rumah.
          </p>
        </div>

        <EmptyState
          icon={BarChart3}
          title="Belum Tersedia Data yang Cukup untuk Dianalisis"
          description="Tambahkan data inspeksi rumah terlebih dahulu agar grafik, persentase, dan interpretasi kondisi ventilasi dapat dihitung secara otomatis."
          actionLabel="Tambah Data Inspeksi"
          actionHref="/inspeksi/tambah"
        />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">
          Analisis Kondisi Ventilasi
        </h1>
        <p className="mt-1 text-sm text-slate-500">
          Rekapitulasi statistik dan interpretasi otomatis dari{" "}
          <strong>{summary.totalHouses}</strong> data inspeksi di database.
        </p>
      </div>

      {/* 8 Metrik Analisis */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatCard
          title="Total Rumah Diperiksa"
          value={summary.totalHouses}
          icon={Home}
          tone="blue"
        />
        <StatCard
          title="Ventilasi Terbatas"
          value={summary.limitedVentilation}
          subtitle={formatPercentage(summary.limitedPercentage)}
          icon={AlertTriangle}
          tone="red"
        />
        <StatCard
          title="Ventilasi Memadai"
          value={summary.adequateVentilation}
          subtitle={formatPercentage(summary.adequatePercentage)}
          icon={CheckCircle2}
          tone="green"
        />
        <StatCard
          title="Persentase Terbatas / Memadai"
          value={`${formatPercentage(summary.limitedPercentage)} / ${formatPercentage(summary.adequatePercentage)}`}
          icon={Percent}
          tone="amber"
        />
        <StatCard
          title="Jendela Jarang Dibuka"
          value={summary.rarelyOpenedWindows}
          subtitle="Rumah perlu edukasi kebiasaan"
          icon={DoorClosed}
          tone="amber"
        />
        <StatCard
          title="Kondisi Udara Pengap"
          value={summary.stuffyAir}
          subtitle="Perlu evaluasi sirkulasi"
          icon={Wind}
          tone="red"
        />
        <StatCard
          title="Keluhan Penghuni (Ada)"
          value={summary.withComplaints}
          subtitle="Rumah melaporkan keluhan"
          icon={MessageSquareWarning}
          tone="amber"
        />
        <StatCard
          title="Perlu Tindak Lanjut"
          value={summary.needsFollowUp}
          subtitle="Belum ditindaklanjuti / proses"
          icon={AlertTriangle}
          tone="blue"
        />
      </div>

      {/* Interpretasi Otomatis Berbasis Data Aktual */}
      <div className="rounded-2xl border border-blue-200 bg-blue-50/70 p-5 sm:p-6">
        <div className="flex items-center gap-2 text-base font-bold text-blue-900">
          <BarChart3 className="h-5 w-5 text-blue-600" />
          Interpretasi Otomatis Hasil Analisis
        </div>
        <div className="mt-3 space-y-2.5 text-sm leading-relaxed text-slate-800">
          {interpretations.map((paragraph, index) => (
            <p key={index}>{paragraph}</p>
          ))}
        </div>
        <div className="mt-4 flex items-start gap-2 rounded-xl bg-white/80 p-3 text-xs text-slate-600">
          <Info className="mt-0.5 h-4 w-4 shrink-0 text-blue-600" />
          <p>{APP_DISCLAIMER}</p>
        </div>
      </div>

      {/* Grafik Visualisasi */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
          <h2 className="mb-3 text-base font-semibold text-slate-900">
            Grafik Batang Kondisi Ventilasi
          </h2>
          <ConditionBarChart data={data.conditionBreakdown} />
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
          <h2 className="mb-3 text-base font-semibold text-slate-900">
            Grafik Lingkaran Proporsi Ventilasi
          </h2>
          <ConditionPieChart data={data.conditionBreakdown} />
        </div>
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-base font-semibold text-slate-900">
            Grafik Berdasarkan Waktu Inspeksi
          </h2>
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

      {/* Tabel Ringkasan Indikator */}
      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs">
        <div className="border-b border-slate-100 px-5 py-4">
          <h2 className="text-base font-semibold text-slate-900">
            Tabel Ringkasan Indikator Inspeksi
          </h2>
        </div>
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-slate-200 text-left text-sm">
            <thead className="bg-slate-50 text-xs font-semibold uppercase tracking-wider text-slate-600">
              <tr>
                <th className="px-5 py-3">Indikator</th>
                <th className="px-5 py-3">Jumlah Rumah</th>
                <th className="px-5 py-3">Persentase</th>
                <th className="px-5 py-3">Keterangan</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {factorSummary.map((row) => (
                <tr key={row.indikator} className="hover:bg-slate-50/70">
                  <td className="whitespace-nowrap px-5 py-3.5 font-semibold text-slate-900">
                    {row.indikator}
                  </td>
                  <td className="whitespace-nowrap px-5 py-3.5 text-slate-700">
                    {row.jumlah} rumah
                  </td>
                  <td className="whitespace-nowrap px-5 py-3.5 font-semibold text-blue-700">
                    {formatPercentage(row.persentase)}
                  </td>
                  <td className="px-5 py-3.5 text-slate-600">
                    {row.keterangan}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
