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

export function closeDb(): void {
  if (_db) {
    _db.close();
    _db = null;
  }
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
      displayName TEXT NOT NULL,
      room TEXT DEFAULT '',
      phone TEXT DEFAULT '',
      address TEXT DEFAULT '',
      dingtalk_id TEXT DEFAULT NULL,
      dingtalk_name TEXT DEFAULT NULL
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
      dispatchNote TEXT DEFAULT '',
      createdAt TEXT NOT NULL,
      updatedAt TEXT NOT NULL,
      materialCost REAL DEFAULT 0,
      laborCost REAL DEFAULT 0,
      paymentStatus TEXT DEFAULT 'unpaid',
      satisfied INTEGER,
      feedback TEXT,
      returnReason TEXT,
      room TEXT DEFAULT '',
      phone TEXT DEFAULT '',
      problemType TEXT DEFAULT '',
      address TEXT DEFAULT '',
      beforePhoto TEXT DEFAULT '',
      afterPhoto TEXT DEFAULT '',
      attachments TEXT DEFAULT NULL
    );

    CREATE TABLE IF NOT EXISTS assets (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      type TEXT NOT NULL,
      location TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'normal',
      nextMaintenanceDate TEXT DEFAULT '',
      lastMaintenanceDate TEXT DEFAULT '',
      createdAt TEXT NOT NULL,
      updatedAt TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS materials (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      category TEXT NOT NULL,
      unit TEXT NOT NULL,
      quantity REAL NOT NULL DEFAULT 0,
      unitPrice REAL NOT NULL DEFAULT 0,
      minStock REAL NOT NULL DEFAULT 0,
      location TEXT DEFAULT '',
      createdAt TEXT NOT NULL,
      updatedAt TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS material_records (
      id TEXT PRIMARY KEY,
      materialId TEXT NOT NULL,
      materialName TEXT NOT NULL,
      type TEXT NOT NULL,
      quantity REAL NOT NULL,
      unitPrice REAL DEFAULT 0,
      totalCost REAL DEFAULT 0,
      ticketId TEXT DEFAULT '',
      remark TEXT DEFAULT '',
      operator TEXT DEFAULT '',
      createdAt TEXT NOT NULL,
      FOREIGN KEY (materialId) REFERENCES materials(id)
    );

    CREATE TABLE IF NOT EXISTS sessions (
      token TEXT PRIMARY KEY,
      userId TEXT NOT NULL,
      createdAt TEXT NOT NULL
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
  // ── 保留现有 ──
  ["1", "PPR水管 25mm", "pipe", "米", 200, 8, 50, "A-01"],
  ["2", "铜球阀 DN20", "valve", "个", 30, 45, 10, "A-02"],
  ["3", "BV铜芯线 2.5mm²", "wire", "卷", 15, 120, 5, "B-01"],
  ["4", "单控开关", "switch", "个", 50, 12, 20, "B-02"],
  ["5", "乳胶漆 白色 5L", "paint", "桶", 10, 85, 3, "C-01"],
  ["6", "中性硅酮密封胶", "sealant", "支", 40, 15, 10, "C-02"],
  ["7", "冲击钻头套装", "tool", "套", 5, 68, 2, "D-01"],
  // ── 照明灯具类 (6种) ──
  ["8", "LED 球泡", "lighting", "个", 100, 12, 30, "E-01"],
  ["9", "LED 灯管", "lighting", "根", 80, 15, 20, "E-01"],
  ["10", "环形灯管", "lighting", "根", 30, 18, 10, "E-01"],
  ["11", "吸顶灯盘", "lighting", "个", 20, 25, 5, "E-02"],
  ["12", "声光控/人体感应开关", "lighting", "个", 40, 18, 10, "E-02"],
  ["13", "镇流器", "lighting", "个", 25, 15, 8, "E-02"],
  // ── 水暖管件类 (9种) ──
  ["14", "冷热软管 304不锈钢", "plumbing", "条", 60, 15, 15, "F-01"],
  ["15", "全铜角阀 4分", "plumbing", "个", 50, 18, 15, "F-01"],
  ["16", "单冷水龙头 铜芯", "plumbing", "个", 30, 25, 10, "F-01"],
  ["17", "冷热混水龙头 不锈钢", "plumbing", "个", 15, 85, 5, "F-02"],
  ["18", "花洒套装 手持式", "plumbing", "套", 20, 38, 5, "F-02"],
  ["19", "马桶浮球/进水阀 通用型", "plumbing", "个", 25, 15, 8, "F-02"],
  ["20", "马桶盖 缓降", "plumbing", "个", 15, 35, 5, "F-03"],
  ["21", "生料带 加长加厚", "plumbing", "卷", 100, 2, 30, "F-03"],
  ["22", "PVC 胶水 100ml", "plumbing", "瓶", 20, 6, 5, "F-03"],
  // ── 电气五金类 (11种) ──
  ["23", "五孔插座 10A 86型", "electrical", "个", 80, 10, 20, "G-01"],
  ["24", "一开五孔插座 86型", "electrical", "个", 50, 12, 15, "G-01"],
  ["25", "单开/双开开关 86型", "electrical", "个", 60, 8, 20, "G-01"],
  ["26", "空气开关 1P/2P 16A", "electrical", "个", 30, 20, 10, "G-02"],
  ["27", "漏电保护开关 2P 20A", "electrical", "个", 20, 45, 5, "G-02"],
  ["28", "不锈钢门吸", "electrical", "个", 25, 12, 8, "G-02"],
  ["29", "抽屉轨道 三节 45cm", "electrical", "副", 20, 15, 5, "G-03"],
  ["30", "柜门合页 中弯/直臂", "electrical", "个", 40, 8, 10, "G-03"],
  ["31", "防霉玻璃胶", "electrical", "支", 30, 12, 10, "G-03"],
  ["32", "结构胶/免钉胶 强力型", "electrical", "支", 25, 15, 8, "G-04"],
  ["33", "电焊条 2.5mm", "electrical", "包", 15, 25, 5, "G-04"],
  // ── 维修耗材类 (8种) ──
  ["34", "电工绝缘胶带 PVC", "consumable", "卷", 50, 3, 15, "H-01"],
  ["35", "3M 双面胶 强力", "consumable", "卷", 30, 5, 10, "H-01"],
  ["36", "5号/7号电池 碱性", "consumable", "节", 200, 2, 50, "H-01"],
  ["37", "水泥钉/钢钉 套装", "consumable", "盒", 20, 8, 5, "H-02"],
  ["38", "自攻螺丝 多规格", "consumable", "盒", 25, 10, 5, "H-02"],
  ["39", "尼龙扎带 3*100mm", "consumable", "包", 30, 10, 8, "H-02"],
  ["40", "干磨砂纸 240#", "consumable", "张", 100, 1, 30, "H-03"],
  ["41", "油漆刷 2寸/3寸", "consumable", "把", 40, 3, 10, "H-03"],
  // ── 日常工具类 (11种) ──
  ["42", "螺丝刀套装 十字/一字", "tool", "套", 10, 25, 3, "D-02"],
  ["43", "老虎钳/尖嘴钳 8寸", "tool", "把", 15, 20, 5, "D-02"],
  ["44", "活动扳手 6寸/8寸", "tool", "把", 12, 25, 3, "D-02"],
  ["45", "美工刀 重型/轻型", "tool", "把", 30, 8, 10, "D-03"],
  ["46", "内六角扳手 9件套", "tool", "套", 8, 15, 3, "D-03"],
  ["47", "数显测电笔", "tool", "支", 20, 5, 5, "D-03"],
  ["48", "卷尺 3m/5m", "tool", "个", 15, 10, 5, "D-04"],
  ["49", "羊角锤 0.5P", "tool", "把", 5, 18, 2, "D-04"],
  ["50", "玻璃胶枪 半筒式", "tool", "把", 8, 18, 3, "D-04"],
  ["51", "充电式LED手电筒", "tool", "把", 10, 15, 3, "D-05"],
  ["52", "铝合金人字梯 1.5m", "tool", "把", 3, 180, 1, "D-05"],
];

function seedData(db: Database.Database): void {
  const insertUser = db.prepare(
    "INSERT INTO users (id, username, password, role, displayName, room, phone, address) VALUES (?, ?, ?, ?, ?, ?, ?, ?)"
  );
  const insertTicket = db.prepare(
    "INSERT INTO tickets (id, title, description, status, priority, assignee, assigneeId, submitter, submitterId, dueDate, createdAt, updatedAt) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)"
  );
  const insertAsset = db.prepare(
    "INSERT INTO assets (id, name, type, location, status, nextMaintenanceDate, lastMaintenanceDate, createdAt, updatedAt) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)"
  );
  const insertMaterial = db.prepare(
    "INSERT INTO materials (id, name, category, unit, quantity, unitPrice, minStock, location, createdAt, updatedAt) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)"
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
