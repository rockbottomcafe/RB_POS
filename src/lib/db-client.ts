import Database from 'better-sqlite3';
import path from 'path';
import fs from 'fs';

// Use an absolute path in a writable directory
const dbDir = path.join(process.cwd(), '.db');
const dbPath = path.join(dbDir, 'local.db');

// In a development environment, you might want to ensure a clean slate on startup.
// NOTE: This will delete the database file on every server restart.
// This is useful for development to ensure schema changes are applied,
// but should be removed or disabled for production.
if (process.env.NODE_ENV === 'development') {
  if (fs.existsSync(dbPath)) {
    fs.unlinkSync(dbPath);
    console.log('Removed existing database for development.');
  }
}

// Ensure the directory exists
fs.mkdirSync(dbDir, { recursive: true });

export const db = new Database(dbPath);
db.pragma('journal_mode = WAL');

console.log('Database connected at', dbPath);
