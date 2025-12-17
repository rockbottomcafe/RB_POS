import { getDashboardStats } from '@/lib/actions';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import {
  Bar,
  BarChart as BarChartComponent,
  ResponsiveContainer,
  XAxis,
  YAxis,
  Tooltip,
  Pie,
  PieChart as PieChartComponent,
  Cell,
} from 'recharts';

export default async function DashboardPage() {
  const stats = await getDashboardStats();

  const statCards = [
    { title: 'Total Sales', value: `₹${stats.totalSales.toFixed(2)}` },
    { title: 'Total Invoice', value: stats.totalInvoices },
    { title: 'Dine In Sales', value: `₹${stats.dineInSales.toFixed(2)}` },
    { title: 'UPI Payment Sales', value: `₹0.00` },
    { title: 'Cash Payment Sales', value: `₹${stats.totalSales.toFixed(2)}` },
    { title: 'Card Payment Sales', value: `₹0.00` },
    { title: 'Active Table', value: stats.activeTables },
    { title: 'Total Given Discount', value: `₹0.00` },
    { title: 'Live Total No. of Orders', value: stats.liveOrders },
  ];

  const mostOrderItems = [
    { name: 'Espresso', qty: 3 },
    { name: 'Latte', qty: 3 },
    { name: 'Chicken Sandwich', qty: 3 },
    { name: 'Veggie Wrap', qty: 3 },
    { name: 'Croissant', qty: 2 },
    { name: 'Item F', qty: 2 },
    { name: 'Item G', qty: 2 },
    { name: 'Item H', qty: 2 },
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
          <Card key={index} className={(index >= 6) ? 'bg-primary text-primary-foreground' : ''}>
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
              <BarChartComponent data={mostOrderItems}>
                <XAxis dataKey="name" stroke="#888888" fontSize={12} tickLine={false} axisLine={false} />
                <YAxis stroke="#888888" fontSize={12} tickLine={false} axisLine={false} />
                <Tooltip />
                <Bar dataKey="qty" fill="#dc2626" name="Qty Sold" radius={[4, 4, 0, 0]} />
              </BarChartComponent>
            </ResponsiveContainer>
          </CardContent>
        </Card>
        <Card className="lg:col-span-3">
          <CardHeader>
            <CardTitle>Order Type Sale Summary</CardTitle>
          </CardHeader>
          <CardContent>
             <ResponsiveContainer width="100%" height={300}>
              <PieChartComponent>
                <Pie data={orderTypeData} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={100} label>
                    {orderTypeData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                </Pie>
                <Tooltip />
              </PieChartComponent>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
