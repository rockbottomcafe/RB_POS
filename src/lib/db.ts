
'use server';

import { db as dbClient } from './db-client';
import { getAuth } from 'firebase-admin/auth';
import { getApps, initializeApp, cert } from 'firebase-admin/app';

try {
    // Check if the service account key is available in environment variables
    const serviceAccount = process.env.FIREBASE_SERVICE_ACCOUNT_KEY
      ? JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT_KEY)
      : null;

    if (serviceAccount && getApps().length === 0) {
      initializeApp({
        credential: cert(serviceAccount)
      });
      console.log('Firebase Admin SDK initialized.');
    }
} catch (e) {
    console.error('Firebase Admin SDK initialization failed:', e);
}


export const db = dbClient;

async function createDefaultUser() {
    if (getApps().length === 0) {
        console.log("Firebase not initialized, skipping user creation.");
        return;
    }

    const defaultEmail = 'rockbottomnagpur@gmail.com';
    const defaultPassword = 'Rock@1501';

    try {
        await getAuth().getUserByEmail(defaultEmail);
        console.log('Default user already exists.');
    } catch (error: any) {
        if (error.code === 'auth/user-not-found') {
            await getAuth().createUser({
                email: defaultEmail,
                password: defaultPassword,
                displayName: 'Admin User',
            });
            console.log('Default user created successfully.');
        } else {
            console.error('Error checking for default user:', error);
        }
    }
}

function initializeDb() {
  db.exec(`
    CREATE TABLE IF NOT EXISTS menu_items (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      category TEXT NOT NULL,
      price REAL NOT NULL,
      tax REAL NOT NULL DEFAULT 0,
      foodType TEXT CHECK(foodType IN ('veg', 'non-veg')) NOT NULL
    );

    CREATE TABLE IF NOT EXISTS floor_tables (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      status TEXT CHECK(status IN ('Vacant', 'Occupied', 'Billed')) NOT NULL DEFAULT 'Vacant',
      x_pos INTEGER NOT NULL,
      y_pos INTEGER NOT NULL,
      occupied_at DATETIME
    );
    
    CREATE TABLE IF NOT EXISTS orders (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      table_id INTEGER,
      total REAL NOT NULL,
      tax_amount REAL NOT NULL,
      status TEXT CHECK(status IN ('open', 'paid', 'cancelled')) NOT NULL DEFAULT 'open',
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      duration_seconds INTEGER,
      FOREIGN KEY (table_id) REFERENCES floor_tables(id)
    );

    CREATE TABLE IF NOT EXISTS order_items (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      order_id INTEGER,
      menu_item_id INTEGER,
      quantity INTEGER NOT NULL,
      price REAL NOT NULL,
      tax REAL NOT NULL DEFAULT 0,
      FOREIGN KEY (order_id) REFERENCES orders(id),
      FOREIGN KEY (menu_item_id) REFERENCES menu_items(id)
    );
  `);

  // --- MIGRATION LOGIC ---
  const tableInfo = db.prepare("PRAGMA table_info(floor_tables)").all();
  const columnExists = tableInfo.some((col: any) => col.name === 'occupied_at');

  if (!columnExists) {
    console.log("Migrating 'floor_tables' table: adding 'occupied_at' column.");
    db.exec('ALTER TABLE floor_tables ADD COLUMN occupied_at DATETIME');
  }
  
  const orderItemsInfo = db.prepare("PRAGMA table_info(order_items)").all();
  const taxColumnExists = orderItemsInfo.some((col: any) => col.name === 'tax');

  if (!taxColumnExists) {
    console.log("Migrating 'order_items' table: adding 'tax' column.");
    db.exec('ALTER TABLE order_items ADD COLUMN tax REAL NOT NULL DEFAULT 0');
  }

  // Seed initial tables if empty
  const tableCount = db.prepare('SELECT count(*) as count FROM floor_tables').get() as { count: number };
  if (tableCount.count === 0) {
    const insert = db.prepare('INSERT INTO floor_tables (name, x_pos, y_pos) VALUES (?, ?, ?)');
    const insertMany = db.transaction((tables) => {
      for (const table of tables) insert.run(table.name, table.x, table.y);
    });
    insertMany([
      { name: 'T1', x: 1, y: 1 }, { name: 'T2', x: 2, y: 1 }, { name: 'T3', x: 3, y: 1 },
      { name: 'T4', x: 1, y: 2 }, { name: 'T5', x: 2, y: 2 }, { name: 'T6', x: 3, y: 2 },
      { name: 'T7', x: 1, y: 3 }, { name: 'T8', x: 2, y: 3 }, { name: 'T9', x: 3, y: 3 },
    ]);
  }

  // Seed initial menu items if empty
  const menuCount = db.prepare('SELECT count(*) as count FROM menu_items').get() as { count: number };
  if (menuCount.count === 0) {
    const insert = db.prepare('INSERT INTO menu_items (name, category, price, foodType, tax) VALUES (?, ?, ?, ?, ?)');
    const insertMany = db.transaction((items) => {
        for (const item of items) insert.run(item.name, item.category, item.price, item.foodType, item.tax);
    });
    insertMany([
        { name: 'Espresso', category: 'Coffee', price: 2.50, foodType: 'veg', tax: 0.05 },
        { name: 'Latte', category: 'Coffee', price: 3.50, foodType: 'veg', tax: 0.05 },
        { name: 'Chicken Sandwich', category: 'Sandwiches', price: 7.50, foodType: 'non-veg', tax: 0.1 },
        { name: 'Veggie Wrap', category: 'Sandwiches', price: 6.50, foodType: 'veg', tax: 0.05 },
        { name: 'Croissant', category: 'Pastries', price: 2.75, foodType: 'veg', tax: 0.05 },
        { name: 'Paneer Tikka', category: 'Starters', price: 8.00, foodType: 'veg', tax: 0.1 },
        { name: 'Chicken 65', category: 'Starters', price: 9.50, foodType: 'non-veg', tax: 0.1 },
        { name: 'Butter Chicken', category: 'Main Course', price: 12.00, foodType: 'non-veg', tax: 0.15 },
        { name: 'Palak Paneer', category: 'Main Course', price: 10.00, foodType: 'veg', tax: 0.15 },
    ]);
  }

  console.log('Database initialized successfully.');
}

try {
    initializeDb();
    createDefaultUser();
} catch (error) {
    console.error("Failed to initialize database:", error);
}
