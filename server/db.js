import Database from "better-sqlite3";
const db = new Database(process.env.DB_PATH || "data.sqlite");
db.pragma("journal_mode = WAL");
db.exec(`CREATE TABLE IF NOT EXISTS shipments(number TEXT PRIMARY KEY, status TEXT DEFAULT 'Pending', payload TEXT DEFAULT '{}', updated_at TEXT);
CREATE TABLE IF NOT EXISTS push_subscriptions(id INTEGER PRIMARY KEY AUTOINCREMENT, subscription TEXT UNIQUE);
CREATE TABLE IF NOT EXISTS events(id INTEGER PRIMARY KEY AUTOINCREMENT, number TEXT, description TEXT, location TEXT, event_time TEXT, created_at TEXT DEFAULT CURRENT_TIMESTAMP);`);
export default db;
