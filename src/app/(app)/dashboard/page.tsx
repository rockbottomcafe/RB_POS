import { getDashboardStats } from '@/lib/actions';
import { DashboardClient } from './components/DashboardClient';

export default async function DashboardPage() {
  const stats = await getDashboardStats();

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

  return <DashboardClient stats={stats} mostOrderItems={mostOrderItems} />;
}
