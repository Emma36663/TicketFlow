import { readFileSync, writeFileSync, existsSync, mkdirSync } from "fs";
import { join } from "path";
import type { Material, MaterialRecord } from "./types";

const DATA_DIR = join(process.cwd(), "data");
const MATERIAL_FILE = join(DATA_DIR, "materials.json");
const RECORD_FILE = join(DATA_DIR, "material-records.json");

// ── Material CRUD ──────────────────────────────────────────

function ensureMaterialFile(): void {
  if (!existsSync(DATA_DIR)) {
    mkdirSync(DATA_DIR, { recursive: true });
  }
  if (!existsSync(MATERIAL_FILE)) {
    const seed: Material[] = [
      { id: "1", name: "PPR水管 25mm", category: "pipe", unit: "米", quantity: 200, unitPrice: 8, minStock: 50, location: "A-01", createdAt: "2026-05-01T08:00:00.000Z", updatedAt: "2026-05-01T08:00:00.000Z" },
      { id: "2", name: "铜球阀 DN20", category: "valve", unit: "个", quantity: 30, unitPrice: 45, minStock: 10, location: "A-02", createdAt: "2026-05-01T08:00:00.000Z", updatedAt: "2026-05-01T08:00:00.000Z" },
      { id: "3", name: "BV铜芯线 2.5mm²", category: "wire", unit: "卷", quantity: 15, unitPrice: 120, minStock: 5, location: "B-01", createdAt: "2026-05-01T08:00:00.000Z", updatedAt: "2026-05-01T08:00:00.000Z" },
      { id: "4", name: "单控开关", category: "switch", unit: "个", quantity: 50, unitPrice: 12, minStock: 20, location: "B-02", createdAt: "2026-05-01T08:00:00.000Z", updatedAt: "2026-05-01T08:00:00.000Z" },
      { id: "5", name: "乳胶漆 白色 5L", category: "paint", unit: "桶", quantity: 10, unitPrice: 85, minStock: 3, location: "C-01", createdAt: "2026-05-01T08:00:00.000Z", updatedAt: "2026-05-01T08:00:00.000Z" },
      { id: "6", name: "中性硅酮密封胶", category: "sealant", unit: "支", quantity: 40, unitPrice: 15, minStock: 10, location: "C-02", createdAt: "2026-05-01T08:00:00.000Z", updatedAt: "2026-05-01T08:00:00.000Z" },
      { id: "7", name: "冲击钻头套装", category: "tool", unit: "套", quantity: 5, unitPrice: 68, minStock: 2, location: "D-01", createdAt: "2026-05-01T08:00:00.000Z", updatedAt: "2026-05-01T08:00:00.000Z" },
      { id: "8", name: "LED 球泡", category: "lighting", unit: "个", quantity: 100, unitPrice: 12, minStock: 30, location: "E-01", createdAt: "2026-05-01T08:00:00.000Z", updatedAt: "2026-05-01T08:00:00.000Z" },
      { id: "9", name: "LED 灯管", category: "lighting", unit: "根", quantity: 80, unitPrice: 15, minStock: 20, location: "E-01", createdAt: "2026-05-01T08:00:00.000Z", updatedAt: "2026-05-01T08:00:00.000Z" },
      { id: "10", name: "环形灯管", category: "lighting", unit: "根", quantity: 30, unitPrice: 18, minStock: 10, location: "E-01", createdAt: "2026-05-01T08:00:00.000Z", updatedAt: "2026-05-01T08:00:00.000Z" },
      { id: "11", name: "吸顶灯盘", category: "lighting", unit: "个", quantity: 20, unitPrice: 25, minStock: 5, location: "E-02", createdAt: "2026-05-01T08:00:00.000Z", updatedAt: "2026-05-01T08:00:00.000Z" },
      { id: "12", name: "声光控/人体感应开关", category: "lighting", unit: "个", quantity: 40, unitPrice: 18, minStock: 10, location: "E-02", createdAt: "2026-05-01T08:00:00.000Z", updatedAt: "2026-05-01T08:00:00.000Z" },
      { id: "13", name: "镇流器", category: "lighting", unit: "个", quantity: 25, unitPrice: 15, minStock: 8, location: "E-02", createdAt: "2026-05-01T08:00:00.000Z", updatedAt: "2026-05-01T08:00:00.000Z" },
      { id: "14", name: "冷热软管 304不锈钢", category: "plumbing", unit: "条", quantity: 60, unitPrice: 15, minStock: 15, location: "F-01", createdAt: "2026-05-01T08:00:00.000Z", updatedAt: "2026-05-01T08:00:00.000Z" },
      { id: "15", name: "全铜角阀 4分", category: "plumbing", unit: "个", quantity: 50, unitPrice: 18, minStock: 15, location: "F-01", createdAt: "2026-05-01T08:00:00.000Z", updatedAt: "2026-05-01T08:00:00.000Z" },
      { id: "16", name: "单冷水龙头 铜芯", category: "plumbing", unit: "个", quantity: 30, unitPrice: 25, minStock: 10, location: "F-01", createdAt: "2026-05-01T08:00:00.000Z", updatedAt: "2026-05-01T08:00:00.000Z" },
      { id: "17", name: "冷热混水龙头 不锈钢", category: "plumbing", unit: "个", quantity: 15, unitPrice: 85, minStock: 5, location: "F-02", createdAt: "2026-05-01T08:00:00.000Z", updatedAt: "2026-05-01T08:00:00.000Z" },
      { id: "18", name: "花洒套装 手持式", category: "plumbing", unit: "套", quantity: 20, unitPrice: 38, minStock: 5, location: "F-02", createdAt: "2026-05-01T08:00:00.000Z", updatedAt: "2026-05-01T08:00:00.000Z" },
      { id: "19", name: "马桶浮球/进水阀 通用型", category: "plumbing", unit: "个", quantity: 25, unitPrice: 15, minStock: 8, location: "F-02", createdAt: "2026-05-01T08:00:00.000Z", updatedAt: "2026-05-01T08:00:00.000Z" },
      { id: "20", name: "马桶盖 缓降", category: "plumbing", unit: "个", quantity: 15, unitPrice: 35, minStock: 5, location: "F-03", createdAt: "2026-05-01T08:00:00.000Z", updatedAt: "2026-05-01T08:00:00.000Z" },
      { id: "21", name: "生料带 加长加厚", category: "plumbing", unit: "卷", quantity: 100, unitPrice: 2, minStock: 30, location: "F-03", createdAt: "2026-05-01T08:00:00.000Z", updatedAt: "2026-05-01T08:00:00.000Z" },
      { id: "22", name: "PVC 胶水 100ml", category: "plumbing", unit: "瓶", quantity: 20, unitPrice: 6, minStock: 5, location: "F-03", createdAt: "2026-05-01T08:00:00.000Z", updatedAt: "2026-05-01T08:00:00.000Z" },
      { id: "23", name: "五孔插座 10A 86型", category: "electrical", unit: "个", quantity: 80, unitPrice: 10, minStock: 20, location: "G-01", createdAt: "2026-05-01T08:00:00.000Z", updatedAt: "2026-05-01T08:00:00.000Z" },
      { id: "24", name: "一开五孔插座 86型", category: "electrical", unit: "个", quantity: 50, unitPrice: 12, minStock: 15, location: "G-01", createdAt: "2026-05-01T08:00:00.000Z", updatedAt: "2026-05-01T08:00:00.000Z" },
      { id: "25", name: "单开/双开开关 86型", category: "electrical", unit: "个", quantity: 60, unitPrice: 8, minStock: 20, location: "G-01", createdAt: "2026-05-01T08:00:00.000Z", updatedAt: "2026-05-01T08:00:00.000Z" },
      { id: "26", name: "空气开关 1P/2P 16A", category: "electrical", unit: "个", quantity: 30, unitPrice: 20, minStock: 10, location: "G-02", createdAt: "2026-05-01T08:00:00.000Z", updatedAt: "2026-05-01T08:00:00.000Z" },
      { id: "27", name: "漏电保护开关 2P 20A", category: "electrical", unit: "个", quantity: 20, unitPrice: 45, minStock: 5, location: "G-02", createdAt: "2026-05-01T08:00:00.000Z", updatedAt: "2026-05-01T08:00:00.000Z" },
      { id: "28", name: "不锈钢门吸", category: "electrical", unit: "个", quantity: 25, unitPrice: 12, minStock: 8, location: "G-02", createdAt: "2026-05-01T08:00:00.000Z", updatedAt: "2026-05-01T08:00:00.000Z" },
      { id: "29", name: "抽屉轨道 三节 45cm", category: "electrical", unit: "副", quantity: 20, unitPrice: 15, minStock: 5, location: "G-03", createdAt: "2026-05-01T08:00:00.000Z", updatedAt: "2026-05-01T08:00:00.000Z" },
      { id: "30", name: "柜门合页 中弯/直臂", category: "electrical", unit: "个", quantity: 40, unitPrice: 8, minStock: 10, location: "G-03", createdAt: "2026-05-01T08:00:00.000Z", updatedAt: "2026-05-01T08:00:00.000Z" },
      { id: "31", name: "防霉玻璃胶", category: "electrical", unit: "支", quantity: 30, unitPrice: 12, minStock: 10, location: "G-03", createdAt: "2026-05-01T08:00:00.000Z", updatedAt: "2026-05-01T08:00:00.000Z" },
      { id: "32", name: "结构胶/免钉胶 强力型", category: "electrical", unit: "支", quantity: 25, unitPrice: 15, minStock: 8, location: "G-04", createdAt: "2026-05-01T08:00:00.000Z", updatedAt: "2026-05-01T08:00:00.000Z" },
      { id: "33", name: "电焊条 2.5mm", category: "electrical", unit: "包", quantity: 15, unitPrice: 25, minStock: 5, location: "G-04", createdAt: "2026-05-01T08:00:00.000Z", updatedAt: "2026-05-01T08:00:00.000Z" },
      { id: "34", name: "电工绝缘胶带 PVC", category: "consumable", unit: "卷", quantity: 50, unitPrice: 3, minStock: 15, location: "H-01", createdAt: "2026-05-01T08:00:00.000Z", updatedAt: "2026-05-01T08:00:00.000Z" },
      { id: "35", name: "3M 双面胶 强力", category: "consumable", unit: "卷", quantity: 30, unitPrice: 5, minStock: 10, location: "H-01", createdAt: "2026-05-01T08:00:00.000Z", updatedAt: "2026-05-01T08:00:00.000Z" },
      { id: "36", name: "5号/7号电池 碱性", category: "consumable", unit: "节", quantity: 200, unitPrice: 2, minStock: 50, location: "H-01", createdAt: "2026-05-01T08:00:00.000Z", updatedAt: "2026-05-01T08:00:00.000Z" },
      { id: "37", name: "水泥钉/钢钉 套装", category: "consumable", unit: "盒", quantity: 20, unitPrice: 8, minStock: 5, location: "H-02", createdAt: "2026-05-01T08:00:00.000Z", updatedAt: "2026-05-01T08:00:00.000Z" },
      { id: "38", name: "自攻螺丝 多规格", category: "consumable", unit: "盒", quantity: 25, unitPrice: 10, minStock: 5, location: "H-02", createdAt: "2026-05-01T08:00:00.000Z", updatedAt: "2026-05-01T08:00:00.000Z" },
      { id: "39", name: "尼龙扎带 3*100mm", category: "consumable", unit: "包", quantity: 30, unitPrice: 10, minStock: 8, location: "H-02", createdAt: "2026-05-01T08:00:00.000Z", updatedAt: "2026-05-01T08:00:00.000Z" },
      { id: "40", name: "干磨砂纸 240#", category: "consumable", unit: "张", quantity: 100, unitPrice: 1, minStock: 30, location: "H-03", createdAt: "2026-05-01T08:00:00.000Z", updatedAt: "2026-05-01T08:00:00.000Z" },
      { id: "41", name: "油漆刷 2寸/3寸", category: "consumable", unit: "把", quantity: 40, unitPrice: 3, minStock: 10, location: "H-03", createdAt: "2026-05-01T08:00:00.000Z", updatedAt: "2026-05-01T08:00:00.000Z" },
      { id: "42", name: "螺丝刀套装 十字/一字", category: "tool", unit: "套", quantity: 10, unitPrice: 25, minStock: 3, location: "D-02", createdAt: "2026-05-01T08:00:00.000Z", updatedAt: "2026-05-01T08:00:00.000Z" },
      { id: "43", name: "老虎钳/尖嘴钳 8寸", category: "tool", unit: "把", quantity: 15, unitPrice: 20, minStock: 5, location: "D-02", createdAt: "2026-05-01T08:00:00.000Z", updatedAt: "2026-05-01T08:00:00.000Z" },
      { id: "44", name: "活动扳手 6寸/8寸", category: "tool", unit: "把", quantity: 12, unitPrice: 25, minStock: 3, location: "D-02", createdAt: "2026-05-01T08:00:00.000Z", updatedAt: "2026-05-01T08:00:00.000Z" },
      { id: "45", name: "美工刀 重型/轻型", category: "tool", unit: "把", quantity: 30, unitPrice: 8, minStock: 10, location: "D-03", createdAt: "2026-05-01T08:00:00.000Z", updatedAt: "2026-05-01T08:00:00.000Z" },
      { id: "46", name: "内六角扳手 9件套", category: "tool", unit: "套", quantity: 8, unitPrice: 15, minStock: 3, location: "D-03", createdAt: "2026-05-01T08:00:00.000Z", updatedAt: "2026-05-01T08:00:00.000Z" },
      { id: "47", name: "数显测电笔", category: "tool", unit: "支", quantity: 20, unitPrice: 5, minStock: 5, location: "D-03", createdAt: "2026-05-01T08:00:00.000Z", updatedAt: "2026-05-01T08:00:00.000Z" },
      { id: "48", name: "卷尺 3m/5m", category: "tool", unit: "个", quantity: 15, unitPrice: 10, minStock: 5, location: "D-04", createdAt: "2026-05-01T08:00:00.000Z", updatedAt: "2026-05-01T08:00:00.000Z" },
      { id: "49", name: "羊角锤 0.5P", category: "tool", unit: "把", quantity: 5, unitPrice: 18, minStock: 2, location: "D-04", createdAt: "2026-05-01T08:00:00.000Z", updatedAt: "2026-05-01T08:00:00.000Z" },
      { id: "50", name: "玻璃胶枪 半筒式", category: "tool", unit: "把", quantity: 8, unitPrice: 18, minStock: 3, location: "D-04", createdAt: "2026-05-01T08:00:00.000Z", updatedAt: "2026-05-01T08:00:00.000Z" },
      { id: "51", name: "充电式LED手电筒", category: "tool", unit: "把", quantity: 10, unitPrice: 15, minStock: 3, location: "D-05", createdAt: "2026-05-01T08:00:00.000Z", updatedAt: "2026-05-01T08:00:00.000Z" },
      { id: "52", name: "铝合金人字梯 1.5m", category: "tool", unit: "把", quantity: 3, unitPrice: 180, minStock: 1, location: "D-05", createdAt: "2026-05-01T08:00:00.000Z", updatedAt: "2026-05-01T08:00:00.000Z" },
    ];
    writeFileSync(MATERIAL_FILE, JSON.stringify(seed, null, 2), "utf-8");
  }
}

export function getMaterials(): Material[] {
  ensureMaterialFile();
  const raw = readFileSync(MATERIAL_FILE, "utf-8");
  return JSON.parse(raw);
}

export function getMaterialById(id: string): Material | undefined {
  return getMaterials().find((m) => m.id === id);
}

export function createMaterial(data: Omit<Material, "id" | "createdAt" | "updatedAt">): Material {
  const materials = getMaterials();
  const now = new Date().toISOString();
  const material: Material = { ...data, id: String(Date.now()), createdAt: now, updatedAt: now };
  materials.push(material);
  writeFileSync(MATERIAL_FILE, JSON.stringify(materials, null, 2), "utf-8");
  return material;
}

export function updateMaterial(id: string, patch: Partial<Material>): Material | undefined {
  const materials = getMaterials();
  const idx = materials.findIndex((m) => m.id === id);
  if (idx === -1) return undefined;
  materials[idx] = { ...materials[idx], ...patch, updatedAt: new Date().toISOString() };
  writeFileSync(MATERIAL_FILE, JSON.stringify(materials, null, 2), "utf-8");
  return materials[idx];
}

export function deleteMaterial(id: string): boolean {
  const materials = getMaterials();
  const idx = materials.findIndex((m) => m.id === id);
  if (idx === -1) return false;
  materials.splice(idx, 1);
  writeFileSync(MATERIAL_FILE, JSON.stringify(materials, null, 2), "utf-8");
  return true;
}

// ── Material Records CRUD ──────────────────────────────────

function ensureRecordFile(): void {
  if (!existsSync(DATA_DIR)) {
    mkdirSync(DATA_DIR, { recursive: true });
  }
  if (!existsSync(RECORD_FILE)) {
    writeFileSync(RECORD_FILE, "[]", "utf-8");
  }
}

export function getRecords(): MaterialRecord[] {
  ensureRecordFile();
  const raw = readFileSync(RECORD_FILE, "utf-8");
  return JSON.parse(raw);
}

export function getRecordsByMaterialId(materialId: string): MaterialRecord[] {
  return getRecords().filter((r) => r.materialId === materialId);
}

export function createRecord(data: Omit<MaterialRecord, "id" | "createdAt">): MaterialRecord {
  const records = getRecords();
  const record: MaterialRecord = {
    ...data,
    id: String(Date.now()),
    createdAt: new Date().toISOString(),
  };
  records.push(record);
  writeFileSync(RECORD_FILE, JSON.stringify(records, null, 2), "utf-8");
  return record;
}

/** Update material stock quantity and return updated material */
export function adjustStock(materialId: string, delta: number): Material | undefined {
  const material = getMaterialById(materialId);
  if (!material) return undefined;
  const newQty = material.quantity + delta;
  if (newQty < 0) return undefined; // insufficient stock
  return updateMaterial(materialId, { quantity: newQty });
}
