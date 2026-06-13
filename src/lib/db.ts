import Database from "better-sqlite3";
import { join } from "path";
import { existsSync, mkdirSync } from "fs";

const DATA_DIR = join(process.cwd(), "data");
const DB_PATH = join(DATA_DIR, "app.db");

let _db: Database.Database | null = null;

/** Replace DB instance (for tests to use in-memory) */
export function setTestDb(db: InstanceType<typeof Database>): void {
  createTables(db);
  _db = db;
}

export function resetDb(): void {
  _db = null;
}

export function getDb(): Database.Database {
  if (_db) return _db;

  if (!existsSync(DATA_DIR)) {
    mkdirSync(DATA_DIR, { recursive: true });
  }

  const isNew = !existsSync(DB_PATH);
  _db = new Database(DB_PATH);
  _db.pragma("journal_mode = WAL");
  _db.pragma("foreign_keys = ON");

  createTables(_db);

  if (isNew) {
    seedData(_db);
  }

  return _db;
}

function createTables(db: Database.Database): void {
  db.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id TEXT PRIMARY KEY,
      username TEXT UNIQUE NOT NULL,
      password TEXT NOT NULL,
      role TEXT NOT NULL,
      display_name TEXT NOT NULL,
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
      assignee_id TEXT DEFAULT '',
      submitter TEXT NOT NULL,
      submitter_id TEXT NOT NULL,
      due_date TEXT DEFAULT '',
      dispatch_note TEXT DEFAULT '',
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL,
      material_cost REAL DEFAULT 0,
      labor_cost REAL DEFAULT 0,
      payment_status TEXT DEFAULT 'unpaid',
      satisfied INTEGER,
      feedback TEXT,
      return_reason TEXT,
      room TEXT DEFAULT '',
      phone TEXT DEFAULT '',
      problem_type TEXT DEFAULT '',
      address TEXT DEFAULT '',
      before_photo TEXT DEFAULT '',
      after_photo TEXT DEFAULT ''
    );

    CREATE TABLE IF NOT EXISTS assets (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      type TEXT NOT NULL,
      location TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'normal',
      next_maintenance_date TEXT DEFAULT '',
      last_maintenance_date TEXT DEFAULT '',
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS materials (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      category TEXT NOT NULL,
      unit TEXT NOT NULL,
      quantity REAL NOT NULL DEFAULT 0,
      unit_price REAL NOT NULL DEFAULT 0,
      min_stock REAL NOT NULL DEFAULT 0,
      location TEXT DEFAULT '',
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS material_records (
      id TEXT PRIMARY KEY,
      material_id TEXT NOT NULL,
      material_name TEXT NOT NULL,
      type TEXT NOT NULL,
      quantity REAL NOT NULL,
      unit_price REAL DEFAULT 0,
      total_cost REAL DEFAULT 0,
      ticket_id TEXT DEFAULT '',
      remark TEXT DEFAULT '',
      operator TEXT DEFAULT '',
      created_at TEXT NOT NULL,
      FOREIGN KEY (material_id) REFERENCES materials(id)
    );
  `);
}

const USER_SEED = [
  ["1", "zhangsan", "123456", "resident", "张三(住户)", "A-301", "13800001234", "building-1"],
  ["2", "lisi", "123456", "property_manager", "李四(物业管理员)", "", "", ""],
  ["3", "wangwu", "123456", "dispatcher", "王五(调度员)", "", "", ""],
  ["4", "zhaoliu", "123456", "technician", "赵六(维修人员)", "", "138-0000-0004", ""],
  ["5", "qianqi", "123456", "finance_staff", "钱七(财务)", "", "", ""],
  ["6", "sunba", "123456", "warehouse_manager", "孙八(仓库管理员)", "", "", ""],
];

const TICKET_SEED = [
  ["1", "会议室投影仪坏了", "B3 会议室投影仪无法正常开机，需要维修或更换。", "submitted", "medium", "", "", "张三(住户)", "1", "", "2026-05-23T10:00:00.000Z", "2026-05-23T10:00:00.000Z"],
  ["2", "VPN 连接超时", "远程办公时 VPN 频繁断连，影响正常工作。", "dispatched", "high", "赵六(维修人员)", "4", "张三(住户)", "1", "2026-05-25", "2026-05-22T09:00:00.000Z", "2026-05-22T11:00:00.000Z"],
];

const ASSET_SEED = [
  ["1", "A栋1号电梯", "elevator", "A栋", "normal", "2026-06-15", "2026-03-15", "2026-01-10T08:00:00.000Z", "2026-03-15T17:00:00.000Z"],
  ["2", "B栋中央空调", "air_conditioner", "B栋机房", "maintenance", "2026-06-01", "2025-12-01", "2026-01-10T08:00:00.000Z", "2026-05-28T10:00:00.000Z"],
  ["3", "地下车库消防栓A", "fire_equipment", "地下一层", "normal", "2026-07-01", "2026-01-01", "2026-01-10T08:00:00.000Z", "2026-01-01T16:00:00.000Z"],
  ["4", "大门口监控摄像头", "camera", "小区大门", "fault", "2026-05-25", "2026-02-20", "2026-01-10T08:00:00.000Z", "2026-05-24T09:00:00.000Z"],
  ["5", "C栋供水泵", "water_pump", "C栋地下室", "normal", "2026-08-01", "2026-02-01", "2026-01-10T08:00:00.000Z", "2026-02-01T14:00:00.000Z"],
  ["6", "北门停车道闸", "parking_gate", "北门入口", "normal", "2026-06-20", "2025-12-20", "2026-01-10T08:00:00.000Z", "2025-12-20T11:00:00.000Z"],
  ["7", "A栋2号电梯", "elevator", "A栋", "fault", "2026-05-20", "2026-03-01", "2026-01-10T08:00:00.000Z", "2026-05-19T08:00:00.000Z"],
  ["8", "B栋3楼空调机组", "air_conditioner", "B栋3层", "retired", "", "2025-06-15", "2026-01-10T08:00:00.000Z", "2026-04-01T10:00:00.000Z"],
];

const MATERIAL_SEED = [
  ["1", "PPR水管 25mm", "pipe", "米", 200, 8, 50, "A-01"],
  ["2", "铜球阀 DN20", "valve", "个", 30, 45, 10, "A-02"],
  ["3", "BV铜芯线 2.5mm²", "wire", "卷", 15, 120, 5, "B-01"],
  ["4", "单控开关", "switch", "个", 50, 12, 20, "B-02"],
  ["5", "乳胶漆 白色 5L", "paint", "桶", 10, 85, 3, "C-01"],
  ["6", "中性硅酮密封胶", "sealant", "支", 40, 15, 10, "C-02"],
  ["7", "冲击钻头套装", "tool", "套", 5, 68, 2, "D-01"],
  ["8", "生料带", "other", "卷", 100, 3, 30, "A-03"],
];

function seedData(db: Database.Database): void {
  const insertUser = db.prepare(
    "INSERT INTO users (id, username, password, role, display_name, room, phone, address) VALUES (?, ?, ?, ?, ?, ?, ?, ?)"
  );
  const insertTicket = db.prepare(
    "INSERT INTO tickets (id, title, description, status, priority, assignee, assignee_id, submitter, submitter_id, due_date, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)"
  );
  const insertAsset = db.prepare(
    "INSERT INTO assets (id, name, type, location, status, next_maintenance_date, last_maintenance_date, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)"
  );
  const insertMaterial = db.prepare(
    "INSERT INTO materials (id, name, category, unit, quantity, unit_price, min_stock, location, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)"
  );

  const now = new Date().toISOString();
  const seedAll = db.transaction(() => {
    for (const u of USER_SEED) insertUser.run(...u);
    for (const t of TICKET_SEED) insertTicket.run(...t);
    for (const a of ASSET_SEED) insertAsset.run(...a);
    for (const m of MATERIAL_SEED) {
      insertMaterial.run(m[0], m[1], m[2], m[3], m[4], m[5], m[6], m[7], now, now);
    }
  });
  seedAll();
}
