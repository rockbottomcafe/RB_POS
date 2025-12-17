'use server';

import { db as dbClient } from './db-client';

export const db = dbClient;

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
      tax REAL NOT NULL,
      FOREIGN KEY (order_id) REFERENCES orders(id),
      FOREIGN KEY (menu_item_id) REFERENCES menu_items(id)
    );
  `);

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
        { name: 'Espresso', category: 'Coffee', price: 2.50, foodType: 'veg', tax: 0 },
        { name: 'Latte', category: 'Coffee', price: 3.50, foodType: 'veg', tax: 0 },
        { name: 'Chicken Sandwich', category: 'Sandwiches', price: 7.50, foodType: 'non-veg', tax: 0 },
        { name: 'Veggie Wrap', category: 'Sandwiches', price: 6.50, foodType: 'veg', tax: 0 },
        { name: 'Croissant', category: 'Pastries', price: 2.75, foodType: 'veg', tax: 0 },
    ]);
  }

  // Add duration_seconds column to orders table if it doesn't exist
  try {
    db.prepare('SELECT duration_seconds FROM orders LIMIT 1').get();
  } catch (error) {
    db.exec('ALTER TABLE orders ADD COLUMN duration_seconds INTEGER');
  }

   // Add tax column to order_items table if it doesn't exist
  try {
    db.prepare('SELECT tax FROM order_items LIMIT 1').get();
  } catch (error) {
    db.exec('ALTER TABLE order_items ADD COLUMN tax REAL NOT NULL DEFAULT 0');
  }

  // Update tax column to have a default value
  try {
    db.exec(`
      CREATE TABLE IF NOT EXISTS menu_items_new (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL,
        category TEXT NOT NULL,
        price REAL NOT NULL,
        tax REAL NOT NULL DEFAULT 0,
        foodType TEXT CHECK(foodType IN ('veg', 'non-veg')) NOT NULL
      );
    `);
    db.exec('INSERT INTO menu_items_new (id, name, category, price, tax, foodType) SELECT id, name, category, price, COALESCE(tax, 0.05), foodType FROM menu_items;');
    db.exec('DROP TABLE menu_items;');
    db.exec('ALTER TABLE menu_items_new RENAME TO menu_items;');
  } catch (e) {
    // ignore if it fails, probably because it's already done
  }


  console.log('Database initialized successfully.');
}

try {
    initializeDb();
} catch (error) {
    console.error("Failed to initialize database:", error);
}
