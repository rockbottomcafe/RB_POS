
'use client';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import {
  Bar,
  BarChart,
  ResponsiveContainer,
  XAxis,
  YAxis,
  Tooltip,
  Pie,
  PieChart,
  Cell,
  Legend,
} from 'recharts';

type DashboardClientProps = {
  stats: {
    totalSales: number;
    totalInvoices: number;
    dineInSales: number;
    activeTables: number;
    liveOrders: number;
    totalDiscount: number;
    upiSales: number;
    cashSales: number;
    cardSales: number;
  };
  mostOrderItems: { name: string; qty: number }[];
};

export function DashboardClient({ stats, mostOrderItems }: DashboardClientProps) {
  const statCards = [
    { title: 'Total Sales', value: `₹${stats.totalSales.toFixed(2)}` },
    { title: 'Total Invoice', value: stats.totalInvoices },
    { title: 'Dine In Sales', value: `₹${stats.dineInSales.toFixed(2)}` },
    { title: 'UPI Payment Sales', value: `₹${stats.upiSales.toFixed(2)}` },
    { title: 'Cash Payment Sales', value: `₹${stats.cashSales.toFixed(2)}` },
    { title: 'Card Payment Sales', value: `₹${stats.cardSales.toFixed(2)}` },
    { title: 'Active Table', value: stats.activeTables },
    { title: 'Total Given Discount', value: `₹${stats.totalDiscount.toFixed(2)}` },
    { title: 'Live Total No. of Orders', value: stats.liveOrders },
  ];

  const orderTypeData = [
    { name: 'Dine-in', value: 70, color: '#dc2626' },
    { name: 'Pickup', value: 30, color: '#fecdd3' },
  ];

  return (
    <div>
      <div className="flex justify-between items-center mb-4">
        <h1 className="text-2xl font-bold">Dashboard</h1>
        <Button variant="outline">Filter</Button>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
        {statCards.map((card, index) => (
          <Card
            key={index}
            className={index >= 6 ? 'bg-primary text-primary-foreground' : ''}
          >
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">{card.title}</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{card.value}</div>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-7 mt-6">
        <Card className="lg:col-span-4">
          <CardHeader>
            <CardTitle>Most Order Items</CardTitle>
          </CardHeader>
          <CardContent className="pl-2">
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={mostOrderItems}>
                <XAxis
                  dataKey="name"
                  stroke="#888888"
                  fontSize={12}
                  tickLine={false}
                  axisLine={false}
                />
                <YAxis
                  stroke="#888888"
                  fontSize={12}
                  tickLine={false}
                  axisLine={false}
                />
                <Tooltip />
                <Bar
                  dataKey="qty"
                  fill="#dc2626"
                  name="Qty Sold"
                  radius={[4, 4, 0, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
        <Card className="lg:col-span-3">
          <CardHeader>
            <CardTitle>Order Type Sale Summary</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={orderTypeData}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  outerRadius={100}
                  label
                >
                  {orderTypeData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
