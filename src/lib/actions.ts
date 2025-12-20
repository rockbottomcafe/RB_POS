
'use server';

import { revalidatePath } from 'next/cache';
import { db } from './db';
import type { MenuItem, Table, Order, OrderItem, FoodType, TableStatus, OrderStatus, OrderHistoryItem } from './types';
import * as xlsx from 'xlsx';

// Menu Item Actions
export async function getMenuItems(query?: string): Promise<MenuItem[]> {
  const stmt = query
    ? db.prepare("SELECT * FROM menu_items WHERE name LIKE ? OR category LIKE ?")
    : db.prepare("SELECT * FROM menu_items");
  const params = query ? [`%${query}%`, `%${query}%`] : [];
  return stmt.all(...params) as MenuItem[];
}

export async function addMenuItem(item: Omit<MenuItem, 'id'>) {
    db.prepare('INSERT INTO menu_items (name, category, price, foodType) VALUES (@name, @category, @price, @foodType)')
      .run({
          name: item.name,
          category: item.category,
          price: item.price,
          foodType: item.foodType
      });
    revalidatePath('/management/items');
}


export async function updateMenuItem(id: number, updates: Partial<MenuItem>) {
  const fields = Object.keys(updates).filter(k => k !== 'id');
  const setClause = fields.map(field => `${field} = ?`).join(', ');
  const values = fields.map(field => (updates as any)[field]);
  
  if (fields.length === 0) return;

  const stmt = db.prepare(`UPDATE menu_items SET ${setClause} WHERE id = ?`);
  stmt.run(...values, id);
  revalidatePath('/management/items');
}

export async function deleteMenuItem(id: number) {
    db.prepare('DELETE FROM menu_items WHERE id = ?').run(id);
    revalidatePath('/management/items');
}

export async function bulkUploadMenu(buffer: ArrayBuffer) {
  const workbook = xlsx.read(buffer, { type: 'buffer' });
  const sheetName = workbook.SheetNames[0];
  const sheet = workbook.Sheets[sheetName];
  const data = xlsx.utils.sheet_to_json(sheet) as any[];

  const insert = db.prepare('INSERT INTO menu_items (name, category, price, foodType) VALUES (@name, @category, @price, @foodType)');
  const transaction = db.transaction((items) => {
    for (const item of items) {
        // Basic validation
        if (item.name && item.category && item.price && item.foodType) {
            insert.run({
                name: item.name,
                category: item.category,
                price: parseFloat(item.price) || 0,
                foodType: ['veg', 'non-veg'].includes(item.foodType) ? item.foodType : 'veg',
            });
        }
    }
  });

  try {
    transaction(data);
    revalidatePath('/management/items');
    return { success: true, message: `${data.length} processed.` };
  } catch (error) {
    console.error(error);
    return { success: false, message: 'An error occurred during the bulk upload.' };
  }
}

// Table Actions
export async function getTables(): Promise<Table[]> {
  const query = `
    SELECT 
      ft.*,
      CASE 
        WHEN ft.status = 'Occupied' THEN o.total
        ELSE NULL 
      END as orderTotal
    FROM floor_tables ft
    LEFT JOIN (
      SELECT table_id, total
      FROM orders
      WHERE status IN ('open', 'billed')
    ) o ON ft.id = o.table_id
    ORDER BY ft.y_pos, ft.x_pos
  `;
  return db.prepare(query).all() as Table[];
}

export async function updateTablePosition(id: number, x_pos: number, y_pos: number) {
  db.prepare('UPDATE floor_tables SET x_pos = ?, y_pos = ? WHERE id = ?').run(x_pos, y_pos, id);
  revalidatePath('/floor-plan');
}

export async function updateTableStatus(id: number, status: TableStatus) {
    let occupiedAtClause = "";
    if (status === 'Occupied') {
        // Only set occupied_at if it's currently NULL
        occupiedAtClause = ", occupied_at = COALESCE(occupied_at, datetime('now'))";
    } else if (status === 'Vacant') {
        occupiedAtClause = ", occupied_at = NULL";
    }
    
    db.prepare(`UPDATE floor_tables SET status = ?${occupiedAtClause} WHERE id = ?`).run(status, id);

    revalidatePath('/floor-plan');
    revalidatePath(`/pos/${id}`);
}

export async function addTable(name: string) {
    // Find the first available grid spot
    const allCells = Array.from({ length: 5 * 8 }, (_, i) => ({ y: Math.floor(i / 8) + 1, x: (i % 8) + 1 }));
    const occupiedCells = db.prepare('SELECT x_pos, y_pos FROM floor_tables').all() as {x_pos: number, y_pos: number}[];
    const firstAvailable = allCells.find(cell => !occupiedCells.some(occupied => occupied.x_pos === cell.x && occupied.y_pos === cell.y));

    if (!firstAvailable) {
        throw new Error("No available space on the floor plan.");
    }
    db.prepare('INSERT INTO floor_tables (name, x_pos, y_pos) VALUES (?, ?, ?)').run(name, firstAvailable.x, firstAvailable.y);
    revalidatePath('/management/tables');
    revalidatePath('/floor-plan');
}

export async function updateTable(id: number, updates: Partial<Table>) {
    const fields = Object.keys(updates).filter(k => k !== 'id');
    const setClause = fields.map(field => `${field} = ?`).join(', ');
    const values = fields.map(field => (updates as any)[field]);

    if (fields.length === 0) return;

    db.prepare(`UPDATE floor_tables SET ${setClause} WHERE id = ?`).run(...values, id);
    revalidatePath('/management/tables');
    revalidatePath('/floor-plan');
    revalidatePath(`/pos/${id}`);
}

export async function deleteTable(id: number) {
    db.prepare('DELETE FROM floor_tables WHERE id = ?').run(id);
    revalidatePath('/management/tables');
    revalidatePath('/floor-plan');
}


// Order Actions
export async function getTableDetails(tableId: number): Promise<{table: Table | null, order: Order | null, items: OrderItem[]}> {
    const table = db.prepare('SELECT * FROM floor_tables WHERE id = ?').get(tableId) as Table | null;
    if (!table) return { table: null, order: null, items: [] };

    const order = db.prepare("SELECT * FROM orders WHERE table_id = ? AND status IN ('open', 'billed')").get(tableId) as Order | null;
    let items: OrderItem[] = [];
    if (order) {
        items = db.prepare(`
            SELECT oi.*, mi.name FROM order_items oi
            JOIN menu_items mi ON oi.menu_item_id = mi.id
            WHERE oi.order_id = ?
        `).all(order.id) as OrderItem[];
    }
    return { table, order, items };
}

export async function getOrderForPrint(orderId: number): Promise<{order: Order; items: OrderItem[]; table: Table} | null> {
    const order = db.prepare('SELECT * FROM orders WHERE id = ?').get(orderId) as Order;
    if (!order) return null;
    
    const table = db.prepare('SELECT * FROM floor_tables WHERE id = ?').get(order.table_id) as Table;
    if (!table) return null;

    const items = db.prepare(`
        SELECT oi.*, mi.name FROM order_items oi
        JOIN menu_items mi ON oi.menu_item_id = mi.id
        WHERE oi.order_id = ?
    `).all(orderId) as OrderItem[];

    // If the order is not yet paid, calculate the current duration for the print.
    if (order.status !== 'paid' && table.occupied_at) {
        const occupiedTime = new Date(table.occupied_at.endsWith('Z') ? table.occupied_at : table.occupied_at + 'Z').getTime();
        const now = new Date().getTime();
        order.duration_seconds = Math.floor((now - occupiedTime) / 1000);
    }


    return { order, items, table };
}

export async function modifyOrder(tableId: number, items: { id: number, quantity: number, price: number }[], discount: number) {
    let order = db.prepare("SELECT * FROM orders WHERE table_id = ? AND status IN ('open', 'billed')").get(tableId) as Order | null;

    if (items.length === 0) {
        if (order) {
            db.prepare('DELETE FROM order_items WHERE order_id = ?').run(order.id);
            db.prepare('DELETE FROM orders WHERE id = ?').run(order.id);
            await updateTableStatus(tableId, 'Vacant');
        }
        revalidatePath(`/pos/${tableId}`);
        revalidatePath('/floor-plan');
        return;
    }

    const table = db.prepare('SELECT * FROM floor_tables WHERE id = ?').get(tableId) as Table;

    if (!order) {
        const result = db.prepare('INSERT INTO orders (table_id, total, discount) VALUES (?, 0, 0)').run(tableId);
        order = db.prepare('SELECT * FROM orders WHERE id = ?').get(result.lastInsertRowid) as Order;
        if (table && table.status === 'Vacant') {
            await updateTableStatus(tableId, 'Occupied');
        }
    }

    if (!order) {
        throw new Error("Could not create or find order.");
    }
    
    // Clear existing items and add new ones
    db.prepare('DELETE FROM order_items WHERE order_id = ?').run(order.id);
    
    const insertItem = db.prepare('INSERT INTO order_items (order_id, menu_item_id, quantity, price) VALUES (?, ?, ?, ?)');
    const transaction = db.transaction((orderItems) => {
        for (const item of orderItems) {
            insertItem.run(order!.id, item.id, item.quantity, item.price);
        }
    });
    transaction(items);
    
    // Recalculate total
    const subtotal = items.reduce((acc, item) => acc + item.price * item.quantity, 0);
    const grandTotal = subtotal - discount;

    db.prepare('UPDATE orders SET total = ?, discount = ? WHERE id = ?').run(grandTotal, discount, order.id);

    revalidatePath(`/pos/${tableId}`);
    revalidatePath('/floor-plan');
    return db.prepare('SELECT * FROM orders WHERE id = ?').get(order.id) as Order;
}

export async function clearOrderAndResetTable(tableId: number, orderId: number) {
    const order = db.prepare('SELECT id FROM orders WHERE id = ?').get(orderId);
    if (!order) {
      // If order doesn't exist, we can't delete it, but we can still try to make the table vacant
      await updateTableStatus(tableId, 'Vacant');
      return;
    }

    db.prepare('DELETE FROM order_items WHERE order_id = ?').run(orderId);
    db.prepare('DELETE FROM orders WHERE id = ?').run(orderId);
    await updateTableStatus(tableId, 'Vacant');
    revalidatePath(`/pos/${tableId}`);
    revalidatePath('/floor-plan');
}


export async function finalizeBill(
    orderId: number, 
    tableId: number,
    payments: { method: string; amount: number }[]
) {
    const transaction = db.transaction(() => {
        const table = db.prepare('SELECT occupied_at FROM floor_tables WHERE id = ?').get(tableId) as { occupied_at: string | null };
        let durationSeconds = null;

        if (table?.occupied_at) {
            const occupiedTime = new Date(table.occupied_at.endsWith('Z') ? table.occupied_at : table.occupied_at + 'Z').getTime();
            const now = new Date().getTime();
            durationSeconds = Math.floor((now - occupiedTime) / 1000);
        }
        
        const paymentMethods = payments.map(p => `${p.method}: ${p.amount.toFixed(2)}`).join(', ');


        db.prepare("UPDATE orders SET status = 'paid', duration_seconds = ?, payment_method = ? WHERE id = ?")
          .run(durationSeconds, paymentMethods, orderId);
        
        const insertPayment = db.prepare('INSERT INTO payments (order_id, method, amount) VALUES (?, ?, ?)');
        for (const payment of payments) {
            insertPayment.run(orderId, payment.method, payment.amount);
        }
    });

    transaction();
    await updateTableStatus(tableId, 'Vacant');

    revalidatePath(`/pos/${tableId}`);
    revalidatePath('/floor-plan');
    revalidatePath('/history');
    revalidatePath('/dashboard');
    revalidatePath('/reports');
}

export async function markAsBilled(orderId: number, tableId: number) {
    db.prepare("UPDATE orders SET status = 'billed' WHERE id = ?").run(orderId);
    await updateTableStatus(tableId, 'Billed');
    revalidatePath(`/pos/${tableId}`);
    revalidatePath('/floor-plan');
    return { orderId, tableId };
}

// Dashboard Actions
export async function getDashboardStats() {
    const today = new Date().toISOString().split('T')[0];
    const startDate = `${today} 00:00:00`;
    const endDate = `${today} 23:59:59`;

    const totalSales = db.prepare("SELECT SUM(total) as total FROM orders WHERE status = 'paid' AND created_at BETWEEN ? AND ?").get(startDate, endDate) as { total: number };
    const totalInvoices = db.prepare("SELECT COUNT(*) as count FROM orders WHERE status = 'paid' AND created_at BETWEEN ? AND ?").get(startDate, endDate) as { count: number };
    const dineInSales = db.prepare("SELECT SUM(o.total) as total FROM orders o JOIN floor_tables t ON o.table_id = t.id WHERE o.status = 'paid' AND o.created_at BETWEEN ? AND ?").get(startDate, endDate) as { total: number };
    const activeTables = db.prepare("SELECT COUNT(*) as count FROM floor_tables WHERE status != 'Vacant'").get() as { count: number };
    const liveOrders = db.prepare("SELECT COUNT(*) as count FROM orders WHERE status = 'open' AND created_at BETWEEN ? AND ?").get(startDate, endDate) as { count: number };
    const totalDiscount = db.prepare("SELECT SUM(discount) as total FROM orders WHERE status = 'paid' AND created_at BETWEEN ? AND ?").get(startDate, endDate) as { total: number };
    
    const upiSales = db.prepare("SELECT SUM(amount) as total FROM payments p JOIN orders o on p.order_id = o.id WHERE p.method = 'UPI' AND o.created_at BETWEEN ? AND ?").get(startDate, endDate) as { total: number };
    const cashSales = db.prepare("SELECT SUM(amount) as total FROM payments p JOIN orders o on p.order_id = o.id WHERE p.method = 'Cash' AND o.created_at BETWEEN ? AND ?").get(startDate, endDate) as { total: number };
    const cardSales = db.prepare("SELECT SUM(amount) as total FROM payments p JOIN orders o on p.order_id = o.id WHERE p.method = 'Card' AND o.created_at BETWEEN ? AND ?").get(startDate, endDate) as { total: number };


    return {
        totalSales: totalSales?.total || 0,
        totalInvoices: totalInvoices?.count || 0,
        dineInSales: dineInSales?.total || 0,
        activeTables: activeTables?.count || 0,
        liveOrders: liveOrders?.count || 0,
        totalDiscount: totalDiscount?.total || 0,
        upiSales: upiSales?.total || 0,
        cashSales: cashSales?.total || 0,
        cardSales: cardSales?.total || 0,
    };
}

// Order History Actions
export async function getOrderHistory(): Promise<OrderHistoryItem[]> {
    const query = `
        SELECT o.*, t.name as tableName, GROUP_CONCAT(p.method || ': ' || p.amount) as payment_method
        FROM orders o
        JOIN floor_tables t ON o.table_id = t.id
        LEFT JOIN payments p ON o.id = p.order_id
        WHERE o.status IN ('paid', 'cancelled', 'billed')
        GROUP BY o.id
        ORDER BY o.created_at DESC
    `;
    return db.prepare(query).all() as OrderHistoryItem[];
}

export async function deleteOrder(orderId: number): Promise<void> {
    // We need to run this in a transaction to ensure all deletes succeed or fail together.
    const transaction = db.transaction((id) => {
      db.prepare('DELETE FROM payments WHERE order_id = ?').run(id);
      db.prepare('DELETE FROM order_items WHERE order_id = ?').run(id);
      db.prepare('DELETE FROM orders WHERE id = ?').run(id);
    });
    
    transaction(orderId);
    revalidatePath('/history');
}

// Report Actions
async function getReportData(startDate: string, endDate: string) {
    const totalSales = db.prepare("SELECT SUM(total) as value FROM orders WHERE status = 'paid' AND created_at BETWEEN ? AND ?").get(startDate, endDate) as { value: number };
    const totalOrders = db.prepare("SELECT COUNT(*) as value FROM orders WHERE status = 'paid' AND created_at BETWEEN ? AND ?").get(startDate, endDate) as { value: number };
    const totalDiscount = db.prepare("SELECT SUM(discount) as value FROM orders WHERE status = 'paid' AND created_at BETWEEN ? AND ?").get(startDate, endDate) as { value: number };

    return {
        totalSales: totalSales?.value || 0,
        totalOrders: totalOrders?.value || 0,
        totalDiscount: totalDiscount?.value || 0,
    };
}

export async function getWeeklyReport() {
    const today = new Date();
    const dayOfWeek = today.getDay(); // Sunday - 0, Monday - 1, etc.
    const startDate = new Date(today);
    startDate.setDate(today.getDate() - dayOfWeek);
    startDate.setHours(0, 0, 0, 0);

    const endDate = new Date(startDate);
    endDate.setDate(startDate.getDate() + 6);
    endDate.setHours(23, 59, 59, 999);
    
    return getReportData(startDate.toISOString(), endDate.toISOString());
}

export async function getMonthlyReport() {
    const today = new Date();
    const startDate = new Date(today.getFullYear(), today.getMonth(), 1);
    const endDate = new Date(today.getFullYear(), today.getMonth() + 1, 0);
    endDate.setHours(23, 59, 59, 999);

    return getReportData(startDate.toISOString(), endDate.toISOString());
}

export async function getEodReport(date: string) {
    const startDate = `${date} 00:00:00`;
    const endDate = `${date} 23:59:59`;
  
    const salesData = await getReportData(startDate, endDate);
  
    const paymentMethods = db.prepare(`
      SELECT method, SUM(amount) as total
      FROM payments
      WHERE created_at BETWEEN ? AND ?
      GROUP BY method
    `).all(startDate, endDate) as { method: string; total: number }[];
  
    const topItems = db.prepare(`
        SELECT 
            mi.name, 
            SUM(oi.quantity) as qty
        FROM order_items oi
        JOIN menu_items mi ON oi.menu_item_id = mi.id
        JOIN orders o ON oi.order_id = o.id
        WHERE o.status = 'paid' AND o.created_at BETWEEN ? AND ?
        GROUP BY mi.name
        ORDER BY qty DESC
        LIMIT 5
    `).all(startDate, endDate) as { name: string; qty: number }[];

    const paymentBreakdown = {
        Cash: paymentMethods.find(p => p.method === 'Cash')?.total || 0,
        Card: paymentMethods.find(p => p.method === 'Card')?.total || 0,
        UPI: paymentMethods.find(p => p.method === 'UPI')?.total || 0,
    }
  
    return {
      date,
      ...salesData,
      paymentBreakdown,
      topItems,
    };
  }
  
  export type EodReportData = Awaited<ReturnType<typeof getEodReport>>;
