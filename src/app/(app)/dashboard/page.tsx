
import { getDashboardStats } from '@/lib/actions';
import { DashboardClient } from './components/DashboardClient';
import { db } from '@/lib/db';

async function getMostOrderedItems() {
    const today = new Date().toISOString().split('T')[0];
    const startDate = `${today} 00:00:00`;
    const endDate = `${today} 23:59:59`;

    const query = `
        SELECT 
            mi.name, 
            SUM(oi.quantity) as qty
        FROM order_items oi
        JOIN menu_items mi ON oi.menu_item_id = mi.id
        JOIN orders o ON oi.order_id = o.id
        WHERE o.status = 'paid' AND o.created_at BETWEEN ? AND ?
        GROUP BY mi.name
        ORDER BY qty DESC
        LIMIT 10
    `;

    return db.prepare(query).all(startDate, endDate) as { name: string; qty: number }[];
}


export default async function DashboardPage() {
  const stats = await getDashboardStats();
  const mostOrderItems = await getMostOrderedItems();

  return <DashboardClient stats={stats} mostOrderItems={mostOrderItems} />;
}
