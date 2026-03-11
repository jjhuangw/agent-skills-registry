import Database from 'better-sqlite3';
import path from 'path';
import fs from 'fs';

const dataDir = path.join(__dirname, '../../data');
if (!fs.existsSync(dataDir)) {
  fs.mkdirSync(dataDir, { recursive: true });
}

const db = new Database(path.join(dataDir, 'skills.db'));

db.pragma('journal_mode = WAL');

try {
  db.exec(`
    CREATE TABLE IF NOT EXISTS skills (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      description TEXT DEFAULT '',
      tags TEXT DEFAULT '',
      author TEXT DEFAULT '',
      created_at TEXT DEFAULT (datetime('now'))
    );
  `);
} catch (err) {
  console.error('Failed to initialize database:', err);
  process.exit(1);
}

process.on('exit', () => db.close());
process.on('SIGINT', () => process.exit(0));
process.on('SIGTERM', () => process.exit(0));

export default db;
