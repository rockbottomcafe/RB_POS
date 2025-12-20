
import { getWeeklyReport, getMonthlyReport } from "@/lib/actions";
import { ReportClient } from "./components/ReportClient";
import { BarChart, FileText } from "lucide-react";
import { Button } from "@/components/ui/button";
import Link from "next/link";

export default async function ReportsPage() {
  const weeklyData = await getWeeklyReport();
  const monthlyData = await getMonthlyReport();

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-start">
        <div>
            <h1 className="text-3xl font-bold font-headline flex items-center gap-2">
                <BarChart className="w-8 h-8" />
                Reports
            </h1>
            <p className="text-muted-foreground">View weekly and monthly sales reports.</p>
        </div>
        <Button asChild>
          <Link href="/reports/eod">
            <FileText className="mr-2" />
            EOD Report
          </Link>
        </Button>
      </div>
      <ReportClient weeklyData={weeklyData} monthlyData={monthlyData} />
    </div>
  );
}
