import { getDb } from "@/lib/db";
import type { Material, MaterialRecord, MaterialCategory, RecordType } from "./types";

function rowToMaterial(row: Record<string, unknown>): Material {
  return {
    id: row.id as string,
    name: row.name as string,
    category: row.category as MaterialCategory,
    unit: row.unit as string,
    quantity: row.quantity as number,
    unitPrice: row.unit_price as number,
    minStock: row.min_stock as number,
    location: (row.location as string) || "",
    createdAt: row.created_at as string,
    updatedAt: row.updated_at as string,
  };
}

function rowToRecord(row: Record<string, unknown>): MaterialRecord {
  return {
    id: row.id as string,
    materialId: row.material_id as string,
    materialName: row.material_name as string,
    type: row.type as RecordType,
    quantity: row.quantity as number,
    unitPrice: (row.unit_price as number) || 0,
    totalCost: (row.total_cost as number) || 0,
    ticketId: (row.ticket_id as string) || undefined,
    remark: (row.remark as string) || "",
    operator: (row.operator as string) || "",
    createdAt: row.created_at as string,
  };
}

// ── Material CRUD ──────────────────────────────────────────

export function getMaterials(): Material[] {
  const rows = getDb()
    .prepare("SELECT * FROM materials ORDER BY created_at DESC")
    .all() as Record<string, unknown>[];
  return rows.map(rowToMaterial);
}

export function getMaterialById(id: string): Material | undefined {
  const row = getDb()
    .prepare("SELECT * FROM materials WHERE id = ?")
    .get(id) as Record<string, unknown> | undefined;
  return row ? rowToMaterial(row) : undefined;
}

export function createMaterial(
  data: Omit<Material, "id" | "createdAt" | "updatedAt">
): Material {
  const db = getDb();
  const id = String(Date.now());
  const now = new Date().toISOString();

  db.prepare(`
    INSERT INTO materials (id, name, category, unit, quantity, unit_price, min_stock, location, created_at, updated_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(id, data.name, data.category, data.unit, data.quantity, data.unitPrice, data.minStock, data.location || "", now, now);

  return getMaterialById(id)!;
}

export function updateMaterial(
  id: string,
  patch: Partial<Material>
): Material | undefined {
  const db = getDb();
  const existing = getMaterialById(id);
  if (!existing) return undefined;

  const fieldMap: Record<string, string> = {
    name: "name", category: "category", unit: "unit",
    quantity: "quantity", unitPrice: "unit_price",
    minStock: "min_stock", location: "location",
  };

  const sets: string[] = ["updated_at = ?"];
  const values: unknown[] = [new Date().toISOString()];

  for (const [key, col] of Object.entries(fieldMap)) {
    const k = key as keyof Material;
    if (patch[k] !== undefined) {
      sets.push(`${col} = ?`);
      values.push(patch[k]);
    }
  }

  values.push(id);
  db.prepare(`UPDATE materials SET ${sets.join(", ")} WHERE id = ?`).run(...values);
  return getMaterialById(id);
}

export function deleteMaterial(id: string): boolean {
  const result = getDb().prepare("DELETE FROM materials WHERE id = ?").run(id);
  return result.changes > 0;
}

// ── Material Records CRUD ──────────────────────────────────

export function getRecords(): MaterialRecord[] {
  const rows = getDb()
    .prepare("SELECT * FROM material_records ORDER BY created_at DESC")
    .all() as Record<string, unknown>[];
  return rows.map(rowToRecord);
}

export function getRecordsByMaterialId(materialId: string): MaterialRecord[] {
  const rows = getDb()
    .prepare("SELECT * FROM material_records WHERE material_id = ? ORDER BY created_at DESC")
    .all(materialId) as Record<string, unknown>[];
  return rows.map(rowToRecord);
}

export function createRecord(
  data: Omit<MaterialRecord, "id" | "createdAt">
): MaterialRecord {
  const db = getDb();
  const id = String(Date.now());
  const now = new Date().toISOString();

  db.prepare(`
    INSERT INTO material_records (id, material_id, material_name, type, quantity, unit_price, total_cost, ticket_id, remark, operator, created_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(
    id, data.materialId, data.materialName, data.type,
    data.quantity, data.unitPrice || 0, data.totalCost || 0,
    data.ticketId || "", data.remark || "", data.operator || "", now
  );

  return getRecordsByMaterialId(data.materialId).find(r => r.id === id) ?? {
    ...data, id, createdAt: now,
  };
}

export function adjustStock(
  materialId: string,
  delta: number
): Material | undefined {
  const material = getMaterialById(materialId);
  if (!material) return undefined;
  const newQty = material.quantity + delta;
  if (newQty < 0) return undefined;
  return updateMaterial(materialId, { quantity: newQty });
}
