
import { EodReportClient } from "./components/EodReportClient";
import { getEodReport } from "@/lib/actions";
import { FileText } from "lucide-react";

export default async function EodReportPage() {
  const today = new Date().toISOString().split('T')[0];
  const reportData = await getEodReport(today);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold font-headline flex items-center gap-2">
          <FileText className="w-8 h-8" />
          End-of-Day Report
        </h1>
        <p className="text-muted-foreground">
          A summary of all sales activities for a selected day.
        </p>
      </div>
      <EodReportClient initialReportData={reportData} />
    </div>
  );
}
