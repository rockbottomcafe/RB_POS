import Database from 'better-sqlite3';
import path from 'path';

// Use an absolute path in a writable directory
const dbPath = path.join(process.cwd(), '.db', 'local.db');
require('fs').mkdirSync(path.dirname(dbPath), { recursive: true });

export const db = new Database(dbPath);
db.pragma('journal_mode = WAL');

console.log('Database connected at', dbPath);
