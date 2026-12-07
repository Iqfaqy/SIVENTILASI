"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import * as XLSX from "xlsx";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import {
  Download,
  FileSpreadsheet,
  FileText,
  Filter,
  Info,
  Printer,
  RotateCcw,
} from "lucide-react";
import type { ReportDataResult } from "@/actions/inspection";
import { FollowUpBadge, VentilationBadge } from "@/components/ui/Badge";
import { EmptyState } from "@/components/ui/EmptyState";
import { APP_DISCLAIMER } from "@/lib/recommendations";
import {
  AIR_LABELS,
  COMPLAINT_LABELS,
  FOLLOW_UP_LABELS,
  VENTILATION_LABELS,
  WINDOW_LABELS,
  formatPercentage,
  formatTanggalIndonesia,
} from "@/lib/utils";

interface ReportClientProps {
  report: ReportDataResult;
  filters: {
    reportType: string;
    ventilation: string;
    dateFrom: string;
    dateTo: string;
  };
}

export function ReportClient({ report, filters }: ReportClientProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  const [reportType, setReportType] = useState(filters.reportType);
  const [ventilation, setVentilation] = useState(filters.ventilation);
  const [dateFrom, setDateFrom] = useState(filters.dateFrom);
  const [dateTo, setDateTo] = useState(filters.dateTo);

  const applyFilters = (e: React.FormEvent) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (reportType && reportType !== "ALL") params.set("reportType", reportType);
    if (ventilation && ventilation !== "ALL")
      params.set("ventilation", ventilation);
    if (dateFrom) params.set("dateFrom", dateFrom);
    if (dateTo) params.set("dateTo", dateTo);

    startTransition(() => {
      router.push(`/laporan?${params.toString()}`);
    });
  };

  const resetFilters = () => {
    setReportType("ALL");
    setVentilation("ALL");
    setDateFrom("");
    setDateTo("");
    startTransition(() => {
      router.push("/laporan");
    });
  };

  const periodeLabel =
    dateFrom || dateTo
      ? `${dateFrom ? formatTanggalIndonesia(dateFrom) : "Awal"} s.d. ${dateTo ? formatTanggalIndonesia(dateTo) : "Sekarang"}`
      : "Seluruh Periode Pencatatan";

  const conclusionText =
    report.total === 0
      ? "Belum ada data pemeriksaan pada filter periode/kategori yang dipilih."
      : `Berdasarkan hasil pemeriksaan terhadap ${report.total} rumah pada periode ${periodeLabel}, ditemukan ${report.limitedCount} rumah (${formatPercentage(report.limitedPercentage)}) dengan kategori ventilasi terbatas dan ${report.adequateCount} rumah (${formatPercentage(report.adequatePercentage)}) dengan kategori ventilasi memadai. Sebanyak ${report.followUpCount} rumah masih membutuhkan pemantauan atau tindak lanjut.`;

  const recommendationSummaryText =
    report.limitedCount > 0
      ? "Prioritaskan tindak lanjut dan edukasi pada rumah dengan kategori ventilasi terbatas, jendela jarang dibuka, dan kondisi udara pengap. Pastikan perbaikan atau penambahan bukaan ventilasi dilakukan secara bertahap sesuai kondisi hunian."
      : "Pertahankan kondisi ventilasi memadai yang sudah berjalan serta lakukan pemantauan berkala dan edukasi kebiasaan membuka jendela setiap hari.";

  const handleExportCSV = () => {
    if (report.items.length === 0) {
      toast.error("Tidak ada data untuk diekspor ke CSV.");
      return;
    }

    const headers = [
      "No",
      "ID Inspeksi",
      "Nomor Rumah",
      "Alamat",
      "Tanggal Inspeksi",
      "Kondisi Ventilasi",
      "Kondisi Jendela",
      "Kondisi Udara",
      "Keluhan Penghuni",
      "Status Tindak Lanjut",
      "Rekomendasi",
      "Petugas",
    ];

    const escapeCsv = (val: string | number) => {
      const str = String(val ?? "").replace(/"/g, '""');
      return `"${str}"`;
    };

    const rows = report.items.map((item, idx) => [
      idx + 1,
      item.id,
      item.houseNumber,
      item.address,
      formatTanggalIndonesia(item.inspectionDate, "dd/MM/yyyy"),
      VENTILATION_LABELS[item.ventilationCondition],
      WINDOW_LABELS[item.windowCondition],
      AIR_LABELS[item.airCondition],
      COMPLAINT_LABELS[item.occupantComplaint],
      FOLLOW_UP_LABELS[item.followUpStatus],
      item.recommendation,
      item.user.name,
    ]);

    const csvContent =
      "\uFEFF" +
      [headers.map(escapeCsv).join(","), ...rows.map((r) => r.map(escapeCsv).join(","))].join(
        "\r\n"
      );

    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `laporan-siventilasi-${new Date().toISOString().slice(0, 10)}.csv`;
    link.click();
    URL.revokeObjectURL(url);
    toast.success("Laporan CSV berhasil diunduh.");
  };

  const handleExportExcel = () => {
    if (report.items.length === 0) {
      toast.error("Tidak ada data untuk diekspor ke Excel.");
      return;
    }

    const worksheetRows = report.items.map((item, idx) => ({
      No: idx + 1,
      "ID Inspeksi": item.id,
      "Nomor Rumah": item.houseNumber,
      Alamat: item.address,
      "Tanggal Inspeksi": formatTanggalIndonesia(
        item.inspectionDate,
        "dd MMMM yyyy"
      ),
      "Kondisi Ventilasi": VENTILATION_LABELS[item.ventilationCondition],
      "Kondisi Jendela": WINDOW_LABELS[item.windowCondition],
      "Kondisi Udara": AIR_LABELS[item.airCondition],
      "Keluhan Penghuni": COMPLAINT_LABELS[item.occupantComplaint],
      "Status Tindak Lanjut": FOLLOW_UP_LABELS[item.followUpStatus],
      Rekomendasi: item.recommendation,
      "Catatan Petugas": item.officerNotes ?? "-",
      "Petugas Pencatat": item.user.name,
    }));

    const summaryRows = [
      { Keterangan: "Judul Laporan", Nilai: "LAPORAN HASIL INSPEKSI VENTILASI RUMAH" },
      { Keterangan: "Periode Laporan", Nilai: periodeLabel },
      { Keterangan: "Total Rumah Diperiksa", Nilai: report.total },
      { Keterangan: "Ventilasi Terbatas", Nilai: `${report.limitedCount} (${formatPercentage(report.limitedPercentage)})` },
      { Keterangan: "Ventilasi Memadai", Nilai: `${report.adequateCount} (${formatPercentage(report.adequatePercentage)})` },
      { Keterangan: "Perlu Tindak Lanjut", Nilai: report.followUpCount },
      { Keterangan: "Kesimpulan", Nilai: conclusionText },
      { Keterangan: "Rekomendasi", Nilai: recommendationSummaryText },
    ];

    const workbook = XLSX.utils.book_new();
    const sheetSummary = XLSX.utils.json_to_sheet(summaryRows);
    const sheetData = XLSX.utils.json_to_sheet(worksheetRows);
    XLSX.utils.book_append_sheet(workbook, sheetSummary, "Rekapitulasi");
    XLSX.utils.book_append_sheet(workbook, sheetData, "Data Inspeksi");

    XLSX.writeFile(
      workbook,
      `laporan-siventilasi-${new Date().toISOString().slice(0, 10)}.xlsx`
    );
    toast.success("Laporan Excel (.xlsx) berhasil diunduh.");
  };

  const handleExportPDF = () => {
    if (report.items.length === 0) {
      toast.error("Tidak ada data untuk diekspor ke PDF.");
      return;
    }

    const doc = new jsPDF({ orientation: "landscape", unit: "mm", format: "a4" });

    doc.setFontSize(14);
    doc.text("LAPORAN HASIL INSPEKSI VENTILASI RUMAH", 14, 15);
    doc.setFontSize(9.5);
    doc.text(
      `SiVentilasi — Sistem Informasi Inspeksi dan Pemantauan Ventilasi Rumah`,
      14,
      21
    );
    doc.text(`Periode: ${periodeLabel}`, 14, 26);
    doc.text(
      `Total: ${report.total} rumah | Terbatas: ${report.limitedCount} (${formatPercentage(report.limitedPercentage)}) | Memadai: ${report.adequateCount} (${formatPercentage(report.adequatePercentage)}) | Perlu Tindak Lanjut: ${report.followUpCount}`,
      14,
      31
    );

    autoTable(doc, {
      startY: 36,
      head: [
        [
          "No",
          "No. Rumah",
          "Alamat",
          "Tanggal",
          "Ventilasi",
          "Jendela",
          "Udara",
          "Keluhan",
          "Tindak Lanjut",
        ],
      ],
      body: report.items.map((item, idx) => [
        String(idx + 1),
        item.houseNumber,
        item.address,
        formatTanggalIndonesia(item.inspectionDate, "dd/MM/yyyy"),
        VENTILATION_LABELS[item.ventilationCondition],
        WINDOW_LABELS[item.windowCondition],
        AIR_LABELS[item.airCondition],
        COMPLAINT_LABELS[item.occupantComplaint],
        FOLLOW_UP_LABELS[item.followUpStatus],
      ]),
      styles: { fontSize: 8, cellPadding: 2 },
      headStyles: { fillColor: [37, 99, 235] },
    });

    const finalY =
      (doc as unknown as { lastAutoTable?: { finalY: number } }).lastAutoTable
        ?.finalY ?? 150;
    doc.setFontSize(9);
    const conclusionLines = doc.splitTextToSize(
      `Kesimpulan: ${conclusionText}`,
      268
    );
    doc.text(conclusionLines, 14, finalY + 8);
    const recLines = doc.splitTextToSize(
      `Rekomendasi: ${recommendationSummaryText}`,
      268
    );
    doc.text(recLines, 14, finalY + 18);

    doc.save(
      `laporan-siventilasi-${new Date().toISOString().slice(0, 10)}.pdf`
    );
    toast.success("Laporan PDF berhasil diunduh.");
  };

  return (
    <div className="space-y-6">
      {/* Header & Tombol Ekspor */}
      <div className="no-print flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            Laporan Hasil Inspeksi
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Rekapitulasi, cetak laporan resmi, dan ekspor data ke CSV, Excel,
            serta PDF.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-50"
          >
            <Printer className="h-4 w-4" />
            Cetak Laporan
          </button>
          <button
            type="button"
            onClick={handleExportCSV}
            className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-50"
          >
            <Download className="h-4 w-4" />
            Ekspor CSV
          </button>
          <button
            type="button"
            onClick={handleExportExcel}
            className="inline-flex items-center gap-2 rounded-xl bg-green-600 px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-green-700"
          >
            <FileSpreadsheet className="h-4 w-4" />
            Ekspor Excel
          </button>
          <button
            type="button"
            onClick={handleExportPDF}
            className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-blue-700"
          >
            <FileText className="h-4 w-4" />
            Ekspor PDF
          </button>
        </div>
      </div>

      {/* Filter Laporan */}
      <form
        onSubmit={applyFilters}
        className="no-print rounded-2xl border border-slate-200 bg-white p-4 shadow-xs sm:p-5"
      >
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <label
              htmlFor="report-type"
              className="mb-1 block text-xs font-medium text-slate-600"
            >
              Jenis Laporan
            </label>
            <select
              id="report-type"
              value={reportType}
              onChange={(e) => setReportType(e.target.value)}
              className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
            >
              <option value="ALL">Seluruh Inspeksi</option>
              <option value="BY_DATE">Berdasarkan Rentang Tanggal</option>
              <option value="BY_VENTILATION">
                Berdasarkan Kondisi Ventilasi
              </option>
              <option value="FOLLOW_UP">Rumah Perlu Tindak Lanjut</option>
            </select>
          </div>

          <div>
            <label
              htmlFor="report-ventilation"
              className="mb-1 block text-xs font-medium text-slate-600"
            >
              Kondisi Ventilasi
            </label>
            <select
              id="report-ventilation"
              value={ventilation}
              onChange={(e) => setVentilation(e.target.value)}
              className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
            >
              <option value="ALL">Semua Kategori</option>
              <option value="TERBATAS">Ventilasi Terbatas</option>
              <option value="MEMADAI">Ventilasi Memadai</option>
            </select>
          </div>

          <div>
            <label
              htmlFor="report-from"
              className="mb-1 block text-xs font-medium text-slate-600"
            >
              Dari Tanggal
            </label>
            <input
              id="report-from"
              type="date"
              value={dateFrom}
              onChange={(e) => setDateFrom(e.target.value)}
              className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
            />
          </div>

          <div>
            <label
              htmlFor="report-to"
              className="mb-1 block text-xs font-medium text-slate-600"
            >
              Sampai Tanggal
            </label>
            <input
              id="report-to"
              type="date"
              value={dateTo}
              onChange={(e) => setDateTo(e.target.value)}
              className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
            />
          </div>
        </div>

        <div className="mt-4 flex items-center justify-end gap-2 border-t border-slate-100 pt-3">
          {isPending && (
            <span className="mr-auto text-xs text-slate-500">
              Memperbarui laporan...
            </span>
          )}
          <button
            type="button"
            onClick={resetFilters}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Reset
          </button>
          <button
            type="submit"
            className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-blue-700"
          >
            <Filter className="h-3.5 w-3.5" />
            Tampilkan Laporan
          </button>
        </div>
      </form>

      {/* Dokumen Laporan Resmi */}
      <div className="print-container space-y-6 rounded-2xl border border-slate-200 bg-white p-6 shadow-xs sm:p-8">
        <div className="border-b-2 border-slate-200 pb-4 text-center">
          <h2 className="text-lg font-bold tracking-wide text-slate-900 sm:text-xl">
            LAPORAN HASIL INSPEKSI VENTILASI RUMAH
          </h2>
          <p className="mt-1 text-xs font-medium text-slate-600">
            SiVentilasi — Sistem Informasi Inspeksi dan Pemantauan Ventilasi
            Rumah
          </p>
          <p className="mt-1 text-xs text-slate-500">
            Periode Laporan: <strong className="text-slate-700">{periodeLabel}</strong>{" "}
            • Tanggal Cetak:{" "}
            <strong className="text-slate-700">
              {formatTanggalIndonesia(new Date())}
            </strong>
          </p>
        </div>

        {/* Rekapitulasi Jumlah Rumah */}
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5">
            <p className="text-xs text-slate-500">Total Rumah Diperiksa</p>
            <p className="mt-1 text-xl font-bold text-slate-900">
              {report.total}
            </p>
          </div>
          <div className="rounded-xl border border-red-200 bg-red-50/70 p-3.5">
            <p className="text-xs text-red-700">Ventilasi Terbatas</p>
            <p className="mt-1 text-xl font-bold text-red-700">
              {report.limitedCount}{" "}
              <span className="text-sm font-semibold">
                ({formatPercentage(report.limitedPercentage)})
              </span>
            </p>
          </div>
          <div className="rounded-xl border border-green-200 bg-green-50/70 p-3.5">
            <p className="text-xs text-green-700">Ventilasi Memadai</p>
            <p className="mt-1 text-xl font-bold text-green-700">
              {report.adequateCount}{" "}
              <span className="text-sm font-semibold">
                ({formatPercentage(report.adequatePercentage)})
              </span>
            </p>
          </div>
          <div className="rounded-xl border border-amber-200 bg-amber-50/70 p-3.5">
            <p className="text-xs text-amber-800">Perlu Tindak Lanjut</p>
            <p className="mt-1 text-xl font-bold text-amber-800">
              {report.followUpCount}
            </p>
          </div>
        </div>

        {/* Tabel Data Pemeriksaan */}
        {report.items.length === 0 ? (
          <EmptyState
            icon={FileText}
            title="Tidak ada data pada kriteria laporan ini"
            description="Ubah filter tanggal atau kategori laporan untuk menampilkan data hasil inspeksi."
          />
        ) : (
          <div className="overflow-x-auto rounded-xl border border-slate-200">
            <table className="min-w-full divide-y divide-slate-200 text-left text-xs sm:text-sm">
              <thead className="bg-slate-50 text-xs font-semibold uppercase text-slate-600">
                <tr>
                  <th className="px-3.5 py-3">No</th>
                  <th className="px-3.5 py-3">Nomor Rumah</th>
                  <th className="px-3.5 py-3">Alamat</th>
                  <th className="px-3.5 py-3">Tanggal Inspeksi</th>
                  <th className="px-3.5 py-3">Kondisi Ventilasi</th>
                  <th className="px-3.5 py-3">Jendela</th>
                  <th className="px-3.5 py-3">Udara</th>
                  <th className="px-3.5 py-3">Keluhan</th>
                  <th className="px-3.5 py-3">Status Tindak Lanjut</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {report.items.map((item, idx) => (
                  <tr key={item.id}>
                    <td className="px-3.5 py-2.5 text-slate-500">{idx + 1}</td>
                    <td className="whitespace-nowrap px-3.5 py-2.5 font-semibold text-slate-900">
                      {item.houseNumber}
                    </td>
                    <td className="px-3.5 py-2.5 text-slate-600">
                      {item.address}
                    </td>
                    <td className="whitespace-nowrap px-3.5 py-2.5 text-slate-600">
                      {formatTanggalIndonesia(
                        item.inspectionDate,
                        "dd MMM yyyy"
                      )}
                    </td>
                    <td className="whitespace-nowrap px-3.5 py-2.5">
                      <VentilationBadge value={item.ventilationCondition} />
                    </td>
                    <td className="whitespace-nowrap px-3.5 py-2.5 text-slate-700">
                      {WINDOW_LABELS[item.windowCondition]}
                    </td>
                    <td className="whitespace-nowrap px-3.5 py-2.5 text-slate-700">
                      {AIR_LABELS[item.airCondition]}
                    </td>
                    <td className="whitespace-nowrap px-3.5 py-2.5 text-slate-700">
                      {COMPLAINT_LABELS[item.occupantComplaint]}
                    </td>
                    <td className="whitespace-nowrap px-3.5 py-2.5">
                      <FollowUpBadge value={item.followUpStatus} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Kesimpulan dan Rekomendasi */}
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
            <h3 className="text-sm font-semibold text-slate-900">Kesimpulan</h3>
            <p className="mt-1.5 text-xs leading-relaxed text-slate-700 sm:text-sm">
              {conclusionText}
            </p>
          </div>
          <div className="rounded-xl border border-blue-100 bg-blue-50/60 p-4">
            <h3 className="text-sm font-semibold text-blue-900">Rekomendasi</h3>
            <p className="mt-1.5 text-xs leading-relaxed text-slate-700 sm:text-sm">
              {recommendationSummaryText}
            </p>
          </div>
        </div>

        <div className="flex items-start gap-2 rounded-xl bg-slate-50 p-3 text-[11px] text-slate-600">
          <Info className="mt-0.5 h-4 w-4 shrink-0 text-blue-600" />
          <p>{APP_DISCLAIMER}</p>
        </div>
      </div>
    </div>
  );
}
