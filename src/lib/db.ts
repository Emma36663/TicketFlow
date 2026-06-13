import mysql, { type Pool, type RowDataPacket, type ResultSetHeader } from "mysql2/promise";

let _pool: Pool | null = null;
let _initialized = false;

export function getPool(): Pool {
  if (!_pool) {
    _pool = mysql.createPool({
      host: process.env.MYSQL_HOST || "172.17.0.15",
      port: Number(process.env.MYSQL_PORT) || 3306,
      user: process.env.MYSQL_USER || "work1_app",
      password: process.env.MYSQL_PASSWORD || "Work1@2026!N",
      database: process.env.MYSQL_DATABASE || "work1",
      waitForConnections: true,
      connectionLimit: 10,
      charset: "utf8mb4",
    });
  }
  return _pool;
}

// ── Test helpers ──────────────────────────────────────────

export function setTestPool(pool: Pool): void {
  _pool = pool;
  _initialized = false;
}

export function resetPool(): void {
  _pool = null;
  _initialized = false;
}

// ── Init (create tables + seed) ───────────────────────────

export async function initDb(): Promise<void> {
  if (_initialized) return;
  const pool = getPool();

  await pool.execute(`
    CREATE TABLE IF NOT EXISTS users (
      id VARCHAR(64) PRIMARY KEY,
      username VARCHAR(64) UNIQUE NOT NULL,
      password VARCHAR(128) NOT NULL,
      role VARCHAR(32) NOT NULL,
      display_name VARCHAR(128) NOT NULL,
      room VARCHAR(64) DEFAULT '',
      phone VARCHAR(32) DEFAULT '',
      address VARCHAR(256) DEFAULT ''
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4
  `);

  await pool.execute(`
    CREATE TABLE IF NOT EXISTS tickets (
      id VARCHAR(64) PRIMARY KEY,
      title VARCHAR(256) NOT NULL,
      description TEXT,
      status VARCHAR(32) NOT NULL DEFAULT 'submitted',
      priority VARCHAR(16) NOT NULL DEFAULT 'medium',
      assignee VARCHAR(128) DEFAULT '',
      assignee_id VARCHAR(64) DEFAULT '',
      submitter VARCHAR(128) NOT NULL,
      submitter_id VARCHAR(64) NOT NULL,
      due_date VARCHAR(32) DEFAULT '',
      dispatch_note TEXT,
      created_at VARCHAR(32) NOT NULL,
      updated_at VARCHAR(32) NOT NULL,
      material_cost DECIMAL(10,2) DEFAULT 0,
      labor_cost DECIMAL(10,2) DEFAULT 0,
      payment_status VARCHAR(16) DEFAULT 'unpaid',
      satisfied TINYINT(1),
      feedback TEXT,
      return_reason TEXT,
      room VARCHAR(64) DEFAULT '',
      phone VARCHAR(32) DEFAULT '',
      problem_type VARCHAR(64) DEFAULT '',
      address VARCHAR(256) DEFAULT '',
      before_photo TEXT,
      after_photo TEXT
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4
  `);

  await pool.execute(`
    CREATE TABLE IF NOT EXISTS assets (
      id VARCHAR(64) PRIMARY KEY,
      name VARCHAR(256) NOT NULL,
      type VARCHAR(32) NOT NULL,
      location VARCHAR(256) NOT NULL,
      status VARCHAR(32) NOT NULL DEFAULT 'normal',
      next_maintenance_date VARCHAR(32) DEFAULT '',
      last_maintenance_date VARCHAR(32) DEFAULT '',
      created_at VARCHAR(32) NOT NULL,
      updated_at VARCHAR(32) NOT NULL
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4
  `);

  await pool.execute(`
    CREATE TABLE IF NOT EXISTS materials (
      id VARCHAR(64) PRIMARY KEY,
      name VARCHAR(256) NOT NULL,
      category VARCHAR(32) NOT NULL,
      unit VARCHAR(32) NOT NULL,
      quantity DECIMAL(10,2) NOT NULL DEFAULT 0,
      unit_price DECIMAL(10,2) NOT NULL DEFAULT 0,
      min_stock DECIMAL(10,2) NOT NULL DEFAULT 0,
      location VARCHAR(128) DEFAULT '',
      created_at VARCHAR(32) NOT NULL,
      updated_at VARCHAR(32) NOT NULL
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4
  `);

  await pool.execute(`
    CREATE TABLE IF NOT EXISTS material_records (
      id VARCHAR(64) PRIMARY KEY,
      material_id VARCHAR(64) NOT NULL,
      material_name VARCHAR(256) NOT NULL,
      type VARCHAR(32) NOT NULL,
      quantity DECIMAL(10,2) NOT NULL,
      unit_price DECIMAL(10,2) DEFAULT 0,
      total_cost DECIMAL(10,2) DEFAULT 0,
      ticket_id VARCHAR(64) DEFAULT '',
      remark TEXT,
      operator VARCHAR(128) DEFAULT '',
      created_at VARCHAR(32) NOT NULL,
      FOREIGN KEY (material_id) REFERENCES materials(id)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4
  `);

  // Seed data if tables are empty
  const [userRows] = await pool.execute<RowDataPacket[]>("SELECT COUNT(*) as cnt FROM users");
  if ((userRows[0] as { cnt: number }).cnt === 0) {
    await seedData(pool);
  }

  _initialized = true;
}

async function seedData(pool: Pool): Promise<void> {
  const now = new Date().toISOString();

  const users = [
    ["1", "zhangsan", "123456", "resident", "张三(住户)", "A-301", "13800001234", "building-1"],
    ["2", "lisi", "123456", "property_manager", "李四(物业管理员)", "", "", ""],
    ["3", "wangwu", "123456", "dispatcher", "王五(调度员)", "", "", ""],
    ["4", "zhaoliu", "123456", "technician", "赵六(维修人员)", "", "138-0000-0004", ""],
    ["5", "qianqi", "123456", "finance_staff", "钱七(财务)", "", "", ""],
    ["6", "sunba", "123456", "warehouse_manager", "孙八(仓库管理员)", "", "", ""],
  ];

  for (const u of users) {
    await pool.execute(
      "INSERT INTO users (id, username, password, role, display_name, room, phone, address) VALUES (?, ?, ?, ?, ?, ?, ?, ?)",
      u
    );
  }

  const tickets = [
    ["1", "会议室投影仪坏了", "B3 会议室投影仪无法正常开机，需要维修或更换。", "submitted", "medium", "", "", "张三(住户)", "1", "", "", "2026-05-23T10:00:00.000Z", "2026-05-23T10:00:00.000Z"],
    ["2", "VPN 连接超时", "远程办公时 VPN 频繁断连，影响正常工作。", "dispatched", "high", "赵六(维修人员)", "4", "张三(住户)", "1", "2026-05-25", "2026-05-22T09:00:00.000Z", "2026-05-22T11:00:00.000Z"],
  ];

  for (const t of tickets) {
    await pool.execute(
      "INSERT INTO tickets (id, title, description, status, priority, assignee, assignee_id, submitter, submitter_id, due_date, dispatch_note, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)",
      t
    );
  }

  const assets = [
    ["1", "A栋1号电梯", "elevator", "A栋", "normal", "2026-06-15", "2026-03-15", "2026-01-10T08:00:00.000Z", "2026-03-15T17:00:00.000Z"],
    ["2", "B栋中央空调", "air_conditioner", "B栋机房", "maintenance", "2026-06-01", "2025-12-01", "2026-01-10T08:00:00.000Z", "2026-05-28T10:00:00.000Z"],
    ["3", "地下车库消防栓A", "fire_equipment", "地下一层", "normal", "2026-07-01", "2026-01-01", "2026-01-10T08:00:00.000Z", "2026-01-01T16:00:00.000Z"],
    ["4", "大门口监控摄像头", "camera", "小区大门", "fault", "2026-05-25", "2026-02-20", "2026-01-10T08:00:00.000Z", "2026-05-24T09:00:00.000Z"],
    ["5", "C栋供水泵", "water_pump", "C栋地下室", "normal", "2026-08-01", "2026-02-01", "2026-01-10T08:00:00.000Z", "2026-02-01T14:00:00.000Z"],
    ["6", "北门停车道闸", "parking_gate", "北门入口", "normal", "2026-06-20", "2025-12-20", "2026-01-10T08:00:00.000Z", "2025-12-20T11:00:00.000Z"],
    ["7", "A栋2号电梯", "elevator", "A栋", "fault", "2026-05-20", "2026-03-01", "2026-01-10T08:00:00.000Z", "2026-05-19T08:00:00.000Z"],
    ["8", "B栋3楼空调机组", "air_conditioner", "B栋3层", "retired", "", "2025-06-15", "2026-01-10T08:00:00.000Z", "2026-04-01T10:00:00.000Z"],
  ];

  for (const a of assets) {
    await pool.execute(
      "INSERT INTO assets (id, name, type, location, status, next_maintenance_date, last_maintenance_date, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)",
      a
    );
  }

  const materials = [
    ["1", "PPR水管 25mm", "pipe", "米", 200, 8, 50, "A-01"],
    ["2", "铜球阀 DN20", "valve", "个", 30, 45, 10, "A-02"],
    ["3", "BV铜芯线 2.5mm²", "wire", "卷", 15, 120, 5, "B-01"],
    ["4", "单控开关", "switch", "个", 50, 12, 20, "B-02"],
    ["5", "乳胶漆 白色 5L", "paint", "桶", 10, 85, 3, "C-01"],
    ["6", "中性硅酮密封胶", "sealant", "支", 40, 15, 10, "C-02"],
    ["7", "冲击钻头套装", "tool", "套", 5, 68, 2, "D-01"],
    ["8", "生料带", "other", "卷", 100, 3, 30, "A-03"],
  ];

  for (const m of materials) {
    await pool.execute(
      "INSERT INTO materials (id, name, category, unit, quantity, unit_price, min_stock, location, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)",
      [...m, now, now]
    );
  }
}
