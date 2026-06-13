/**
 * One-shot script: migrate existing JSON files in data/ into the new SQLite DB.
 *
 * Usage: npx tsx scripts/migrate-json-to-sqlite.ts
 *
 * Only needed if you have existing data/*.json files you want to preserve.
 * The new SQLite layer already seeds default data on first run if tables are empty.
 *
 * This script:
 *  1. Reads data/users.json, tickets.json, materials.json, material-records.json, assets.json
 *  2. Inserts rows into the SQLite DB (ignoring the seed data that db.ts already inserted)
 *  3. Skips any rows that already exist (by id)
 */

import Database from "better-sqlite3";
import { readFileSync, existsSync } from "fs";
import { join } from "path";

const DATA_DIR = join(process.cwd(), "data");
const DB_PATH = join(DATA_DIR, "ticketflow.db");

// Initialize DB (create tables, enable WAL)
const db = new Database(DB_PATH);
db.pragma("journal_mode = WAL");
db.pragma("foreign_keys = OFF"); // temporarily for migration

// Create tables if not exists (same as db.ts)
db.exec(`
  CREATE TABLE IF NOT EXISTS users (
    id TEXT PRIMARY KEY,
    username TEXT UNIQUE NOT NULL,
    password TEXT NOT NULL,
    role TEXT NOT NULL,
    displayName TEXT NOT NULL,
    room TEXT DEFAULT '',
    phone TEXT DEFAULT '',
    address TEXT DEFAULT ''
  );

  CREATE TABLE IF NOT EXISTS tickets (
    id TEXT PRIMARY KEY,
    title TEXT NOT NULL,
    description TEXT DEFAULT '',
    status TEXT NOT NULL DEFAULT 'submitted',
    priority TEXT NOT NULL DEFAULT 'medium',
    assignee TEXT DEFAULT '',
    assigneeId TEXT DEFAULT '',
    submitter TEXT NOT NULL,
    submitterId TEXT NOT NULL,
    dueDate TEXT DEFAULT '',
    createdAt TEXT NOT NULL,
    updatedAt TEXT NOT NULL,
    materialCost REAL DEFAULT 0,
    laborCost REAL DEFAULT 0,
    paymentStatus TEXT DEFAULT 'unpaid',
    satisfied INTEGER DEFAULT NULL,
    feedback TEXT DEFAULT NULL,
    returnReason TEXT DEFAULT NULL,
    room TEXT DEFAULT NULL,
    phone TEXT DEFAULT NULL,
    problemType TEXT DEFAULT NULL,
    address TEXT DEFAULT NULL,
    attachments TEXT DEFAULT NULL,
    beforePhoto TEXT DEFAULT NULL,
    afterPhoto TEXT DEFAULT NULL
  );

  CREATE TABLE IF NOT EXISTS materials (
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

  CREATE TABLE IF NOT EXISTS material_records (
    id TEXT PRIMARY KEY,
    materialId TEXT NOT NULL,
    materialName TEXT NOT NULL,
    type TEXT NOT NULL,
    quantity INTEGER NOT NULL,
    unitPrice REAL NOT NULL,
    totalCost REAL NOT NULL,
    ticketId TEXT,
    remark TEXT DEFAULT '',
    operator TEXT NOT NULL,
    createdAt TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS assets (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    type TEXT NOT NULL,
    location TEXT NOT NULL DEFAULT '',
    status TEXT NOT NULL DEFAULT 'normal',
    nextMaintenanceDate TEXT DEFAULT '',
    lastMaintenanceDate TEXT DEFAULT '',
    createdAt TEXT NOT NULL,
    updatedAt TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS sessions (
    token TEXT PRIMARY KEY,
    userId TEXT NOT NULL,
    createdAt TEXT NOT NULL
  );
`);

const insertOrIgnore = db.transaction(() => {
  // ── Users ──
  const userFile = join(DATA_DIR, "users.json");
  if (existsSync(userFile)) {
    const users = JSON.parse(readFileSync(userFile, "utf-8"));
    const stmt = db.prepare(
      "INSERT OR IGNORE INTO users (id, username, password, role, displayName, room, phone, address) VALUES (?, ?, ?, ?, ?, ?, ?, ?)"
    );
    for (const u of users) {
      stmt.run(u.id, u.username, u.password, u.role, u.displayName, u.room || "", u.phone || "", u.address || "");
    }
    console.log(`Migrated ${users.length} users`);
  }

  // ── Tickets ──
  const ticketFile = join(DATA_DIR, "tickets.json");
  if (existsSync(ticketFile)) {
    const tickets = JSON.parse(readFileSync(ticketFile, "utf-8"));
    const stmt = db.prepare(
      `INSERT OR IGNORE INTO tickets (id, title, description, status, priority,
        assignee, assigneeId, submitter, submitterId, dueDate, createdAt, updatedAt,
        materialCost, laborCost, paymentStatus, satisfied, feedback, returnReason,
        room, phone, problemType, address, attachments, beforePhoto, afterPhoto)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
    );
    for (const t of tickets) {
      stmt.run(
        t.id,
        t.title,
        t.description || "",
        t.status,
        t.priority,
        t.assignee || "",
        t.assigneeId || "",
        t.submitter,
        t.submitterId,
        t.dueDate || "",
        t.createdAt,
        t.updatedAt,
        t.materialCost ?? 0,
        t.laborCost ?? 0,
        t.paymentStatus || "unpaid",
        t.satisfied === true ? 1 : t.satisfied === false ? 0 : null,
        t.feedback || null,
        t.returnReason || null,
        t.room || null,
        t.phone || null,
        t.problemType || null,
        t.address || null,
        t.attachments ? JSON.stringify(t.attachments) : null,
        t.beforePhoto || null,
        t.afterPhoto || null,
      );
    }
    console.log(`Migrated ${tickets.length} tickets`);
  }

  // ── Materials ──
  const materialFile = join(DATA_DIR, "materials.json");
  if (existsSync(materialFile)) {
    const materials = JSON.parse(readFileSync(materialFile, "utf-8"));
    const stmt = db.prepare(
      "INSERT OR IGNORE INTO materials (id, name, category, unit, quantity, unitPrice, minStock, location, createdAt, updatedAt) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)"
    );
    for (const m of materials) {
      stmt.run(m.id, m.name, m.category, m.unit, m.quantity, m.unitPrice, m.minStock, m.location, m.createdAt, m.updatedAt);
    }
    console.log(`Migrated ${materials.length} materials`);
  }

  // ── Material Records ──
  const recordFile = join(DATA_DIR, "material-records.json");
  if (existsSync(recordFile)) {
    const records = JSON.parse(readFileSync(recordFile, "utf-8"));
    const stmt = db.prepare(
      "INSERT OR IGNORE INTO material_records (id, materialId, materialName, type, quantity, unitPrice, totalCost, ticketId, remark, operator, createdAt) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)"
    );
    for (const r of records) {
      stmt.run(r.id, r.materialId, r.materialName, r.type, r.quantity, r.unitPrice, r.totalCost, r.ticketId || null, r.remark || "", r.operator, r.createdAt);
    }
    console.log(`Migrated ${records.length} material records`);
  }

  // ── Assets ──
  const assetFile = join(DATA_DIR, "assets.json");
  if (existsSync(assetFile)) {
    const assets = JSON.parse(readFileSync(assetFile, "utf-8"));
    const stmt = db.prepare(
      "INSERT OR IGNORE INTO assets (id, name, type, location, status, nextMaintenanceDate, lastMaintenanceDate, createdAt, updatedAt) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)"
    );
    for (const a of assets) {
      stmt.run(a.id, a.name, a.type, a.location, a.status, a.nextMaintenanceDate, a.lastMaintenanceDate, a.createdAt, a.updatedAt);
    }
    console.log(`Migrated ${assets.length} assets`);
  }
});

insertOrIgnore();

db.pragma("foreign_keys = ON");
db.close();

console.log("Migration complete. SQLite DB at:", DB_PATH);
