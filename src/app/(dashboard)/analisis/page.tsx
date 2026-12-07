import { getDashboardAndAnalysisData } from "@/actions/dashboard";
import { AnalysisClient } from "@/components/charts/AnalysisClient";

export const dynamic = "force-dynamic";

export default async function AnalisisPage() {
  const data = await getDashboardAndAnalysisData();
  return <AnalysisClient data={data} />;
}
