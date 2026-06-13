import Database from "better-sqlite3";
import path from "path";

const DB_PATH = path.resolve(process.cwd(), "dev.db");

const globalForDb = globalThis as unknown as { db: Database.Database };

export const db =
  globalForDb.db ||
  new Database(DB_PATH);

if (process.env.NODE_ENV !== "production") globalForDb.db = db;

// Enable WAL mode for better concurrent read performance
db.pragma("journal_mode = WAL");

// Create tables if they don't exist
db.exec(`
  CREATE TABLE IF NOT EXISTS Material (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    category TEXT NOT NULL,
    unit TEXT NOT NULL,
    quantity INTEGER NOT NULL DEFAULT 0,
    unitPrice REAL NOT NULL DEFAULT 0,
    minStock INTEGER NOT NULL DEFAULT 0,
    location TEXT NOT NULL DEFAULT '',
    createdAt TEXT NOT NULL,
    updatedAt TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS MaterialRecord (
    id TEXT PRIMARY KEY,
    materialId TEXT NOT NULL,
    materialName TEXT NOT NULL,
    type TEXT NOT NULL CHECK(type IN ('inbound', 'outbound')),
    quantity INTEGER NOT NULL,
    unitPrice REAL NOT NULL,
    totalCost REAL NOT NULL,
    ticketId TEXT,
    remark TEXT NOT NULL DEFAULT '',
    operator TEXT NOT NULL,
    createdAt TEXT NOT NULL,
    FOREIGN KEY (materialId) REFERENCES Material(id)
  );
`);
