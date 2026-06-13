import { getDb } from "./db";
import type { Material, MaterialRecord } from "./types";

// ── Material CRUD ──────────────────────────────────────────

function rowToMaterial(row: Record<string, unknown>): Material {
  return {
    id: row.id as string,
    name: row.name as string,
    category: row.category as Material["category"],
    unit: row.unit as string,
    quantity: row.quantity as number,
    unitPrice: row.unitPrice as number,
    minStock: row.minStock as number,
    location: row.location as string,
    createdAt: row.createdAt as string,
    updatedAt: row.updatedAt as string,
  };
}

function rowToRecord(row: Record<string, unknown>): MaterialRecord {
  return {
    id: row.id as string,
    materialId: row.materialId as string,
    materialName: row.materialName as string,
    type: row.type as MaterialRecord["type"],
    quantity: row.quantity as number,
    unitPrice: row.unitPrice as number,
    totalCost: row.totalCost as number,
    ticketId: (row.ticketId as string) || undefined,
    remark: row.remark as string,
    operator: row.operator as string,
    createdAt: row.createdAt as string,
  };
}

// ── Material CRUD ──────────────────────────────────────────

export function getMaterials(): Material[] {
  const rows = getDb().prepare("SELECT * FROM materials").all() as Record<string, unknown>[];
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
  const now = new Date().toISOString();
  const id = String(Date.now());

  getDb()
    .prepare(
      `INSERT INTO materials (id, name, category, unit, quantity, unitPrice, minStock, location, createdAt, updatedAt)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
    )
    .run(
      id,
      data.name,
      data.category,
      data.unit,
      data.quantity,
      data.unitPrice,
      data.minStock,
      data.location,
      now,
      now,
    );

  return getMaterialById(id)!;
}

export function updateMaterial(
  id: string,
  patch: Partial<Material>
): Material | undefined {
  const existing = getMaterialById(id);
  if (!existing) return undefined;

  const merged = { ...existing, ...patch, updatedAt: new Date().toISOString() };

  getDb()
    .prepare(
      `UPDATE materials SET name = ?, category = ?, unit = ?, quantity = ?,
        unitPrice = ?, minStock = ?, location = ?, updatedAt = ?
       WHERE id = ?`
    )
    .run(
      merged.name,
      merged.category,
      merged.unit,
      merged.quantity,
      merged.unitPrice,
      merged.minStock,
      merged.location,
      merged.updatedAt,
      id,
    );

  return getMaterialById(id);
}

export function deleteMaterial(id: string): boolean {
  const result = getDb().prepare("DELETE FROM materials WHERE id = ?").run(id);
  return result.changes > 0;
}

// ── Material Records CRUD ──────────────────────────────────

export function getRecords(): MaterialRecord[] {
  const rows = getDb().prepare("SELECT * FROM material_records").all() as Record<string, unknown>[];
  return rows.map(rowToRecord);
}

export function getRecordsByMaterialId(materialId: string): MaterialRecord[] {
  const rows = getDb()
    .prepare("SELECT * FROM material_records WHERE materialId = ?")
    .all(materialId) as Record<string, unknown>[];
  return rows.map(rowToRecord);
}

export function createRecord(
  data: Omit<MaterialRecord, "id" | "createdAt">
): MaterialRecord {
  const id = String(Date.now());
  const createdAt = new Date().toISOString();

  getDb()
    .prepare(
      `INSERT INTO material_records (id, materialId, materialName, type, quantity, unitPrice, totalCost, ticketId, remark, operator, createdAt)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
    )
    .run(
      id,
      data.materialId,
      data.materialName,
      data.type,
      data.quantity,
      data.unitPrice,
      data.totalCost,
      data.ticketId ?? null,
      data.remark,
      data.operator,
      createdAt,
    );

  const row = getDb()
    .prepare("SELECT * FROM material_records WHERE id = ?")
    .get(id) as Record<string, unknown>;
  return rowToRecord(row);
}

/** Update material stock quantity and return updated material */
export function adjustStock(materialId: string, delta: number): Material | undefined {
  const result = getDb()
    .prepare(
      "UPDATE materials SET quantity = quantity + ?, updatedAt = ? WHERE id = ? AND quantity + ? >= 0"
    )
    .run(delta, new Date().toISOString(), materialId, delta);

  if (result.changes === 0) return undefined;
  return getMaterialById(materialId);
}
