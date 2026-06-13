import Database from "better-sqlite3";
import { existsSync, mkdirSync } from "fs";
import { join } from "path";

// ── Database Singleton ───────────────────────────────────────

let db: Database.Database | null = null;

function getDbPath(): string {
  if (process.env.TEST_DB_PATH) {
    return process.env.TEST_DB_PATH;
  }
  return join(process.cwd(), "data", "ticketflow.db");
}

function ensureDir(filePath: string): void {
  const dir = join(filePath, "..");
  if (!existsSync(dir)) {
    mkdirSync(dir, { recursive: true });
  }
}

function initDb(database: Database.Database): void {
  database.pragma("journal_mode = WAL");
  database.pragma("foreign_keys = ON");

  database.exec(`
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
      materialId TEXT NOT NULL REFERENCES materials(id) ON DELETE CASCADE,
      materialName TEXT NOT NULL,
      type TEXT NOT NULL,
      quantity INTEGER NOT NULL,
      unitPrice REAL NOT NULL,
      totalCost REAL NOT NULL,
      ticketId TEXT REFERENCES tickets(id) ON DELETE SET NULL,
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
      userId TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      createdAt TEXT NOT NULL
    );
  `);

  // Auto-cleanup expired sessions (>1 day)
  database.prepare(
    `DELETE FROM sessions WHERE datetime(createdAt) < datetime('now', '-1 day')`
  ).run();

  // Seed data if tables are empty
  const userCount = database.prepare("SELECT COUNT(*) as cnt FROM users").get() as { cnt: number };
  if (userCount.cnt === 0) {
    seedData(database);
  }
}

function seedData(database: Database.Database): void {
  const insertUser = database.prepare(
    "INSERT INTO users (id, username, password, role, displayName, room, phone, address) VALUES (?, ?, ?, ?, ?, ?, ?, ?)"
  );
  const seedUsers = [
    ["1", "zhangsan", "123456", "resident", "张三(住户)", "A-301", "13800001234", "building-1"],
    ["2", "lisi", "123456", "property_manager", "李四(物业管理员)", "", "", ""],
    ["3", "wangwu", "123456", "dispatcher", "王五(调度员)", "", "", ""],
    ["4", "zhaoliu", "123456", "technician", "赵六(维修人员)", "", "138-0000-0004", ""],
    ["5", "qianqi", "123456", "finance_staff", "钱七(财务)", "", "", ""],
    ["6", "sunba", "123456", "warehouse_manager", "孙八(仓库管理员)", "", "", ""],
  ];
  const insertUsers = database.transaction(() => {
    for (const u of seedUsers) {
      insertUser.run(...u);
    }
  });
  insertUsers();

  const insertTicket = database.prepare(
    `INSERT INTO tickets (id, title, description, status, priority, assignee, assigneeId, submitter, submitterId, dueDate, createdAt, updatedAt, materialCost, laborCost, paymentStatus)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
  );
  const seedTickets = [
    [
      "1",
      "会议室投影仪坏了",
      "B3 会议室投影仪无法正常开机，需要维修或更换。",
      "submitted",
      "medium",
      "",
      "",
      "张三(住户)",
      "1",
      "",
      "2026-05-23T10:00:00.000Z",
      "2026-05-23T10:00:00.000Z",
      0,
      0,
      "unpaid",
    ],
    [
      "2",
      "VPN 连接超时",
      "远程办公时 VPN 频繁断连，影响正常工作。",
      "dispatched",
      "high",
      "赵六(维修人员)",
      "4",
      "张三(住户)",
      "1",
      "2026-05-25",
      "2026-05-22T09:00:00.000Z",
      "2026-05-22T11:00:00.000Z",
      0,
      0,
      "unpaid",
    ],
  ];
  const insertTickets = database.transaction(() => {
    for (const t of seedTickets) {
      insertTicket.run(...t);
    }
  });
  insertTickets();

  const insertMaterial = database.prepare(
    "INSERT INTO materials (id, name, category, unit, quantity, unitPrice, minStock, location, createdAt, updatedAt) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)"
  );
  const seedMaterials = [
    ["1", "PPR水管 25mm", "pipe", "米", 200, 8, 50, "A-01", "2026-05-01T08:00:00.000Z", "2026-05-01T08:00:00.000Z"],
    ["2", "铜球阀 DN20", "valve", "个", 30, 45, 10, "A-02", "2026-05-01T08:00:00.000Z", "2026-05-01T08:00:00.000Z"],
    ["3", "BV铜芯线 2.5mm²", "wire", "卷", 15, 120, 5, "B-01", "2026-05-01T08:00:00.000Z", "2026-05-01T08:00:00.000Z"],
    ["4", "单控开关", "switch", "个", 50, 12, 20, "B-02", "2026-05-01T08:00:00.000Z", "2026-05-01T08:00:00.000Z"],
    ["5", "乳胶漆 白色 5L", "paint", "桶", 10, 85, 3, "C-01", "2026-05-01T08:00:00.000Z", "2026-05-01T08:00:00.000Z"],
    ["6", "中性硅酮密封胶", "sealant", "支", 40, 15, 10, "C-02", "2026-05-01T08:00:00.000Z", "2026-05-01T08:00:00.000Z"],
    ["7", "冲击钻头套装", "tool", "套", 5, 68, 2, "D-01", "2026-05-01T08:00:00.000Z", "2026-05-01T08:00:00.000Z"],
    ["8", "生料带", "other", "卷", 100, 3, 30, "A-03", "2026-05-01T08:00:00.000Z", "2026-05-01T08:00:00.000Z"],
  ];
  const insertMaterials = database.transaction(() => {
    for (const m of seedMaterials) {
      insertMaterial.run(...m);
    }
  });
  insertMaterials();

  const insertAsset = database.prepare(
    "INSERT INTO assets (id, name, type, location, status, nextMaintenanceDate, lastMaintenanceDate, createdAt, updatedAt) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)"
  );
  const seedAssets = [
    ["1", "A栋1号电梯", "elevator", "A栋", "normal", "2026-06-15", "2026-03-15", "2026-01-10T08:00:00.000Z", "2026-03-15T17:00:00.000Z"],
    ["2", "B栋中央空调", "air_conditioner", "B栋机房", "maintenance", "2026-06-01", "2025-12-01", "2026-01-10T08:00:00.000Z", "2026-05-28T10:00:00.000Z"],
    ["3", "地下车库消防栓A", "fire_equipment", "地下一层", "normal", "2026-07-01", "2026-01-01", "2026-01-10T08:00:00.000Z", "2026-01-01T16:00:00.000Z"],
    ["4", "大门口监控摄像头", "camera", "小区大门", "fault", "2026-05-25", "2026-02-20", "2026-01-10T08:00:00.000Z", "2026-05-24T09:00:00.000Z"],
    ["5", "C栋供水泵", "water_pump", "C栋地下室", "normal", "2026-08-01", "2026-02-01", "2026-01-10T08:00:00.000Z", "2026-02-01T14:00:00.000Z"],
    ["6", "北门停车道闸", "parking_gate", "北门入口", "normal", "2026-06-20", "2025-12-20", "2026-01-10T08:00:00.000Z", "2025-12-20T11:00:00.000Z"],
    ["7", "A栋2号电梯", "elevator", "A栋", "fault", "2026-05-20", "2026-03-01", "2026-01-10T08:00:00.000Z", "2026-05-19T08:00:00.000Z"],
    ["8", "B栋3楼空调机组", "air_conditioner", "B栋3层", "retired", "", "2025-06-15", "2026-01-10T08:00:00.000Z", "2026-04-01T10:00:00.000Z"],
  ];
  const insertAssets = database.transaction(() => {
    for (const a of seedAssets) {
      insertAsset.run(...a);
    }
  });
  insertAssets();
}

export function getDb(): Database.Database {
  if (!db) {
    const dbPath = getDbPath();
    if (dbPath !== ":memory:") {
      ensureDir(dbPath);
    }
    db = new Database(dbPath);
    initDb(db);
  }
  return db;
}

export function closeDb(): void {
  if (db) {
    db.close();
    db = null;
  }
}
