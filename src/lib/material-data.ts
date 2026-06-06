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
      {
        id: "1", name: "PPR水管 25mm", category: "pipe", unit: "米",
        quantity: 200, unitPrice: 8, minStock: 50, location: "A-01",
        createdAt: "2026-05-01T08:00:00.000Z", updatedAt: "2026-05-01T08:00:00.000Z",
      },
      {
        id: "2", name: "铜球阀 DN20", category: "valve", unit: "个",
        quantity: 30, unitPrice: 45, minStock: 10, location: "A-02",
        createdAt: "2026-05-01T08:00:00.000Z", updatedAt: "2026-05-01T08:00:00.000Z",
      },
      {
        id: "3", name: "BV铜芯线 2.5mm²", category: "wire", unit: "卷",
        quantity: 15, unitPrice: 120, minStock: 5, location: "B-01",
        createdAt: "2026-05-01T08:00:00.000Z", updatedAt: "2026-05-01T08:00:00.000Z",
      },
      {
        id: "4", name: "单控开关", category: "switch", unit: "个",
        quantity: 50, unitPrice: 12, minStock: 20, location: "B-02",
        createdAt: "2026-05-01T08:00:00.000Z", updatedAt: "2026-05-01T08:00:00.000Z",
      },
      {
        id: "5", name: "乳胶漆 白色 5L", category: "paint", unit: "桶",
        quantity: 10, unitPrice: 85, minStock: 3, location: "C-01",
        createdAt: "2026-05-01T08:00:00.000Z", updatedAt: "2026-05-01T08:00:00.000Z",
      },
      {
        id: "6", name: "中性硅酮密封胶", category: "sealant", unit: "支",
        quantity: 40, unitPrice: 15, minStock: 10, location: "C-02",
        createdAt: "2026-05-01T08:00:00.000Z", updatedAt: "2026-05-01T08:00:00.000Z",
      },
      {
        id: "7", name: "冲击钻头套装", category: "tool", unit: "套",
        quantity: 5, unitPrice: 68, minStock: 2, location: "D-01",
        createdAt: "2026-05-01T08:00:00.000Z", updatedAt: "2026-05-01T08:00:00.000Z",
      },
      {
        id: "8", name: "生料带", category: "other", unit: "卷",
        quantity: 100, unitPrice: 3, minStock: 30, location: "A-03",
        createdAt: "2026-05-01T08:00:00.000Z", updatedAt: "2026-05-01T08:00:00.000Z",
      },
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
