import { getReportData } from "@/actions/inspection";
import { ReportClient } from "@/components/inspection/ReportClient";
import type { VentilationCondition } from "@/types";

export const dynamic = "force-dynamic";

interface PageProps {
  searchParams: Promise<{
    reportType?: string;
    ventilation?: string;
    dateFrom?: string;
    dateTo?: string;
  }>;
}

export default async function LaporanPage({ searchParams }: PageProps) {
  const resolved = await searchParams;
  const reportType = (resolved.reportType ?? "ALL") as
    | "ALL"
    | "BY_DATE"
    | "BY_VENTILATION"
    | "FOLLOW_UP";
  const ventilation = (resolved.ventilation ?? "ALL") as
    | VentilationCondition
    | "ALL";
  const dateFrom = resolved.dateFrom ?? "";
  const dateTo = resolved.dateTo ?? "";

  const report = await getReportData({
    reportType,
    ventilation,
    dateFrom,
    dateTo,
  });

  return (
    <ReportClient
      report={report}
      filters={{
        reportType,
        ventilation,
        dateFrom,
        dateTo,
      }}
    />
  );
}
