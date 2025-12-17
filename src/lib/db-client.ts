
import Database from 'better-sqlite3';
import path from 'path';
import fs from 'fs';

// Use an absolute path in a writable directory
const dbDir = path.join(process.cwd(), '.db');
const dbPath = path.join(dbDir, 'local.db');

// Ensure the directory exists
fs.mkdirSync(dbDir, { recursive: true });

export const db = new Database(dbPath);
db.pragma('journal_mode = WAL');

console.log('Database connected at', dbPath);

function initializeDb() {
  db.exec(`
    CREATE TABLE IF NOT EXISTS menu_items (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      category TEXT NOT NULL,
      price REAL NOT NULL,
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
      status TEXT CHECK(status IN ('open', 'paid', 'cancelled')) NOT NULL DEFAULT 'open',
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      duration_seconds INTEGER,
      discount REAL DEFAULT 0,
      FOREIGN KEY (table_id) REFERENCES floor_tables(id)
    );

    CREATE TABLE IF NOT EXISTS order_items (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      order_id INTEGER,
      menu_item_id INTEGER,
      quantity INTEGER NOT NULL,
      price REAL NOT NULL,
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
      { name: 'C1', x: 6, y: 1 }, { name: 'C2', x: 6, y: 2 }
    ]);
  }

  // Seed initial menu items if empty
  const menuCount = db.prepare('SELECT count(*) as count FROM menu_items').get() as { count: number };
  if (menuCount.count === 0) {
    const insert = db.prepare('INSERT INTO menu_items (name, category, price, foodType) VALUES (?, ?, ?, ?)');
    const insertMany = db.transaction((items) => {
        for (const item of items) insert.run(item.name, item.category, item.price, item.foodType);
    });
    insertMany([
        { name: 'Espresso', category: 'Coffee', price: 2.50, foodType: 'veg' },
        { name: 'Latte', category: 'Coffee', price: 3.50, foodType: 'veg' },
        { name: 'Chicken Sandwich', category: 'Sandwiches', price: 7.50, foodType: 'non-veg' },
        { name: 'Veggie Wrap', category: 'Sandwiches', price: 6.50, foodType: 'veg' },
        { name: 'Croissant', category: 'Pastries', price: 2.75, foodType: 'veg' },
        { name: 'Paneer Tikka', category: 'Starters', price: 8.00, foodType: 'veg' },
        { name: 'Chicken 65', category: 'Starters', price: 9.50, foodType: 'non-veg' },
        { name: 'Butter Chicken', category: 'Main Course', price: 12.00, foodType: 'non-veg' },
        { name: 'Palak Paneer', category: 'Main Course', price: 10.00, foodType: 'veg' },
    ]);
  }

  // Migration for occupied_at column
  try {
    const tableInfo = db.prepare("PRAGMA table_info(floor_tables)").all() as {name: string}[];
    if (!tableInfo.some(col => col.name === 'occupied_at')) {
        db.exec('ALTER TABLE floor_tables ADD COLUMN occupied_at DATETIME');
    }
  } catch (err) {
      console.error('Error during floor_tables migration:', err);
  }

  // Migration for discount column
  try {
      const orderTableInfo = db.prepare("PRAGMA table_info(orders)").all() as { name: string }[];
      if (!orderTableInfo.some(col => col.name === 'discount')) {
          db.exec('ALTER TABLE orders ADD COLUMN discount REAL DEFAULT 0');
      }
  } catch (err) {
      console.error('Error during orders migration:', err);
  }

  console.log('Database initialized successfully.');
}

try {
    initializeDb();
} catch (error) {
    console.error("Failed to initialize database:", error);
}
