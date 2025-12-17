'use client';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';

type ReportData = {
  totalSales: number;
  totalOrders: number;
  totalDiscount: number;
};

type ReportClientProps = {
  weeklyData: ReportData;
  monthlyData: ReportData;
};

function ReportCard({ title, value, isCurrency = false }: { title: string; value: number, isCurrency?: boolean }) {
  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="text-sm font-medium">{title}</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="text-2xl font-bold">
          {isCurrency ? `₹${value.toFixed(2)}` : value}
        </div>
      </CardContent>
    </Card>
  );
}

function ReportView({ data }: { data: ReportData }) {
    return (
        <div className="grid gap-4 md:grid-cols-3">
            <ReportCard title="Total Sales" value={data.totalSales} isCurrency />
            <ReportCard title="Total Orders" value={data.totalOrders} />
            <ReportCard title="Total Discount" value={data.totalDiscount} isCurrency />
        </div>
    )
}

export function ReportClient({ weeklyData, monthlyData }: ReportClientProps) {
  return (
    <Tabs defaultValue="weekly" className="space-y-4">
      <TabsList>
        <TabsTrigger value="weekly">This Week</TabsTrigger>
        <TabsTrigger value="monthly">This Month</TabsTrigger>
      </TabsList>
      <TabsContent value="weekly">
        <ReportView data={weeklyData} />
      </TabsContent>
      <TabsContent value="monthly">
        <ReportView data={monthlyData} />
      </TabsContent>
    </Tabs>
  );
}
