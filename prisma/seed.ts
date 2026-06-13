import Database from "better-sqlite3";
import path from "path";

const dbPath = path.resolve(process.cwd(), "dev.db");
const db = new Database(dbPath);

db.pragma("journal_mode = WAL");

// Create tables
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

const SEED_MATERIALS = [
  { name: "PPR水管 25mm", category: "pipe", unit: "米", quantity: 200, unitPrice: 8, minStock: 50, location: "A-01" },
  { name: "铜球阀 DN20", category: "valve", unit: "个", quantity: 30, unitPrice: 45, minStock: 10, location: "A-02" },
  { name: "BV铜芯线 2.5mm²", category: "wire", unit: "卷", quantity: 15, unitPrice: 120, minStock: 5, location: "B-01" },
  { name: "单控开关", category: "switch", unit: "个", quantity: 50, unitPrice: 12, minStock: 20, location: "B-02" },
  { name: "乳胶漆 白色 5L", category: "paint", unit: "桶", quantity: 10, unitPrice: 85, minStock: 3, location: "C-01" },
  { name: "中性硅酮密封胶", category: "sealant", unit: "支", quantity: 40, unitPrice: 15, minStock: 10, location: "C-02" },
  { name: "冲击钻头套装", category: "tool", unit: "套", quantity: 5, unitPrice: 68, minStock: 2, location: "D-01" },
  { name: "LED 球泡", category: "lighting", unit: "个", quantity: 100, unitPrice: 12, minStock: 30, location: "E-01" },
  { name: "LED 灯管", category: "lighting", unit: "根", quantity: 80, unitPrice: 15, minStock: 20, location: "E-01" },
  { name: "环形灯管", category: "lighting", unit: "根", quantity: 30, unitPrice: 18, minStock: 10, location: "E-01" },
  { name: "吸顶灯盘", category: "lighting", unit: "个", quantity: 20, unitPrice: 25, minStock: 5, location: "E-02" },
  { name: "声光控/人体感应开关", category: "lighting", unit: "个", quantity: 40, unitPrice: 18, minStock: 10, location: "E-02" },
  { name: "镇流器", category: "lighting", unit: "个", quantity: 25, unitPrice: 15, minStock: 8, location: "E-02" },
  { name: "冷热软管 304不锈钢", category: "plumbing", unit: "条", quantity: 60, unitPrice: 15, minStock: 15, location: "F-01" },
  { name: "全铜角阀 4分", category: "plumbing", unit: "个", quantity: 50, unitPrice: 18, minStock: 15, location: "F-01" },
  { name: "单冷水龙头 铜芯", category: "plumbing", unit: "个", quantity: 30, unitPrice: 25, minStock: 10, location: "F-01" },
  { name: "冷热混水龙头 不锈钢", category: "plumbing", unit: "个", quantity: 15, unitPrice: 85, minStock: 5, location: "F-02" },
  { name: "花洒套装 手持式", category: "plumbing", unit: "套", quantity: 20, unitPrice: 38, minStock: 5, location: "F-02" },
  { name: "马桶浮球/进水阀 通用型", category: "plumbing", unit: "个", quantity: 25, unitPrice: 15, minStock: 8, location: "F-02" },
  { name: "马桶盖 缓降", category: "plumbing", unit: "个", quantity: 15, unitPrice: 35, minStock: 5, location: "F-03" },
  { name: "生料带 加长加厚", category: "plumbing", unit: "卷", quantity: 100, unitPrice: 2, minStock: 30, location: "F-03" },
  { name: "PVC 胶水 100ml", category: "plumbing", unit: "瓶", quantity: 20, unitPrice: 6, minStock: 5, location: "F-03" },
  { name: "五孔插座 10A 86型", category: "electrical", unit: "个", quantity: 80, unitPrice: 10, minStock: 20, location: "G-01" },
  { name: "一开五孔插座 86型", category: "electrical", unit: "个", quantity: 50, unitPrice: 12, minStock: 15, location: "G-01" },
  { name: "单开/双开开关 86型", category: "electrical", unit: "个", quantity: 60, unitPrice: 8, minStock: 20, location: "G-01" },
  { name: "空气开关 1P/2P 16A", category: "electrical", unit: "个", quantity: 30, unitPrice: 20, minStock: 10, location: "G-02" },
  { name: "漏电保护开关 2P 20A", category: "electrical", unit: "个", quantity: 20, unitPrice: 45, minStock: 5, location: "G-02" },
  { name: "不锈钢门吸", category: "electrical", unit: "个", quantity: 25, unitPrice: 12, minStock: 8, location: "G-02" },
  { name: "抽屉轨道 三节 45cm", category: "electrical", unit: "副", quantity: 20, unitPrice: 15, minStock: 5, location: "G-03" },
  { name: "柜门合页 中弯/直臂", category: "electrical", unit: "个", quantity: 40, unitPrice: 8, minStock: 10, location: "G-03" },
  { name: "防霉玻璃胶", category: "electrical", unit: "支", quantity: 30, unitPrice: 12, minStock: 10, location: "G-03" },
  { name: "结构胶/免钉胶 强力型", category: "electrical", unit: "支", quantity: 25, unitPrice: 15, minStock: 8, location: "G-04" },
  { name: "电焊条 2.5mm", category: "electrical", unit: "包", quantity: 15, unitPrice: 25, minStock: 5, location: "G-04" },
  { name: "电工绝缘胶带 PVC", category: "consumable", unit: "卷", quantity: 50, unitPrice: 3, minStock: 15, location: "H-01" },
  { name: "3M 双面胶 强力", category: "consumable", unit: "卷", quantity: 30, unitPrice: 5, minStock: 10, location: "H-01" },
  { name: "5号/7号电池 碱性", category: "consumable", unit: "节", quantity: 200, unitPrice: 2, minStock: 50, location: "H-01" },
  { name: "水泥钉/钢钉 套装", category: "consumable", unit: "盒", quantity: 20, unitPrice: 8, minStock: 5, location: "H-02" },
  { name: "自攻螺丝 多规格", category: "consumable", unit: "盒", quantity: 25, unitPrice: 10, minStock: 5, location: "H-02" },
  { name: "尼龙扎带 3*100mm", category: "consumable", unit: "包", quantity: 30, unitPrice: 10, minStock: 8, location: "H-02" },
  { name: "干磨砂纸 240#", category: "consumable", unit: "张", quantity: 100, unitPrice: 1, minStock: 30, location: "H-03" },
  { name: "油漆刷 2寸/3寸", category: "consumable", unit: "把", quantity: 40, unitPrice: 3, minStock: 10, location: "H-03" },
  { name: "螺丝刀套装 十字/一字", category: "tool", unit: "套", quantity: 10, unitPrice: 25, minStock: 3, location: "D-02" },
  { name: "老虎钳/尖嘴钳 8寸", category: "tool", unit: "把", quantity: 15, unitPrice: 20, minStock: 5, location: "D-02" },
  { name: "活动扳手 6寸/8寸", category: "tool", unit: "把", quantity: 12, unitPrice: 25, minStock: 3, location: "D-02" },
  { name: "美工刀 重型/轻型", category: "tool", unit: "把", quantity: 30, unitPrice: 8, minStock: 10, location: "D-03" },
  { name: "内六角扳手 9件套", category: "tool", unit: "套", quantity: 8, unitPrice: 15, minStock: 3, location: "D-03" },
  { name: "数显测电笔", category: "tool", unit: "支", quantity: 20, unitPrice: 5, minStock: 5, location: "D-03" },
  { name: "卷尺 3m/5m", category: "tool", unit: "个", quantity: 15, unitPrice: 10, minStock: 5, location: "D-04" },
  { name: "羊角锤 0.5P", category: "tool", unit: "把", quantity: 5, unitPrice: 18, minStock: 2, location: "D-04" },
  { name: "玻璃胶枪 半筒式", category: "tool", unit: "把", quantity: 8, unitPrice: 18, minStock: 3, location: "D-04" },
  { name: "充电式LED手电筒", category: "tool", unit: "把", quantity: 10, unitPrice: 15, minStock: 3, location: "D-05" },
  { name: "铝合金人字梯 1.5m", category: "tool", unit: "把", quantity: 3, unitPrice: 180, minStock: 1, location: "D-05" },
];

console.log("Seeding database...");

// Clear existing data
db.exec("DELETE FROM MaterialRecord");
db.exec("DELETE FROM Material");

// Insert materials
const now = new Date().toISOString();
const insert = db.prepare(
  `INSERT INTO Material (id, name, category, unit, quantity, unitPrice, minStock, location, createdAt, updatedAt)
   VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
);

const insertAll = db.transaction(() => {
  let i = 0;
  for (const m of SEED_MATERIALS) {
    i++;
    insert.run(String(i), m.name, m.category, m.unit, m.quantity, m.unitPrice, m.minStock, m.location, now, now);
  }
  return i;
});

const count = insertAll();
console.log(`Seeded ${count} materials`);
db.close();
