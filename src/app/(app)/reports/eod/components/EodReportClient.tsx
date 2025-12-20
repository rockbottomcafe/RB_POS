
'use client';
import { useState, useTransition } from 'react';
import { Button } from '@/components/ui/button';
import { Calendar } from '@/components/ui/calendar';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';
import { EodReportData, getEodReport } from '@/lib/actions';
import { Calendar as CalendarIcon, Printer } from 'lucide-react';
import { format } from 'date-fns';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';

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

export function EodReportClient({ initialReportData }: { initialReportData: EodReportData }) {
  const [date, setDate] = useState<Date | undefined>(new Date(initialReportData.date));
  const [reportData, setReportData] = useState(initialReportData);
  const [isPending, startTransition] = useTransition();

  const handleDateSelect = (selectedDate: Date | undefined) => {
    if (selectedDate) {
      setDate(selectedDate);
      startTransition(async () => {
        const dateString = format(selectedDate, 'yyyy-MM-dd');
        const data = await getEodReport(dateString);
        setReportData(data);
      });
    }
  };

  const handlePrint = () => {
    const printWindow = window.open(`/print/eod/${reportData.date}`, '_blank');
    printWindow?.focus();
  };


  return (
    <div className="space-y-4">
      <div className="flex items-center gap-4">
        <Popover>
          <PopoverTrigger asChild>
            <Button variant={'outline'} className="w-[280px] justify-start text-left font-normal">
              <CalendarIcon className="mr-2 h-4 w-4" />
              {date ? format(date, 'PPP') : <span>Pick a date</span>}
            </Button>
          </PopoverTrigger>
          <PopoverContent className="w-auto p-0">
            <Calendar
              mode="single"
              selected={date}
              onSelect={handleDateSelect}
              initialFocus
              disabled={(day) => day > new Date() || isPending}
            />
          </PopoverContent>
        </Popover>
        <Button onClick={handlePrint} disabled={isPending}>
            <Printer className="mr-2 h-4 w-4" />
            Print Report
        </Button>
      </div>

      {isPending ? <p>Loading report...</p> : (
        <Card className="relative z-10">
            <CardHeader>
                <CardTitle>Report for {format(new Date(reportData.date), 'PPP')}</CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
                <div className="grid gap-4 md:grid-cols-3">
                    <ReportCard title="Total Sales" value={reportData.totalSales} isCurrency />
                    <ReportCard title="Total Orders" value={reportData.totalOrders} />
                    <ReportCard title="Total Discount" value={reportData.totalDiscount} isCurrency />
                </div>
                
                <Separator />
                
                <div>
                    <h3 className="text-lg font-semibold mb-2">Payment Breakdown</h3>
                    <div className="grid gap-4 md:grid-cols-3">
                        <ReportCard title="Cash" value={reportData.paymentBreakdown.Cash} isCurrency />
                        <ReportCard title="Card" value={reportData.paymentBreakdown.Card} isCurrency />
                        <ReportCard title="UPI" value={reportData.paymentBreakdown.UPI} isCurrency />
                    </div>
                </div>

                <Separator />

                <div>
                    <h3 className="text-lg font-semibold mb-2">Top 5 Selling Items</h3>
                    {reportData.topItems.length > 0 ? (
                        <ul className="space-y-1 text-sm">
                        {reportData.topItems.map(item => (
                            <li key={item.name} className="flex justify-between">
                            <span>{item.name}</span>
                            <span className="font-medium">{item.qty} sold</span>
                            </li>
                        ))}
                        </ul>
                    ) : <p className="text-sm text-muted-foreground">No items sold on this day.</p>}
                </div>
            </CardContent>
        </Card>
      )}
    </div>
  );
}
