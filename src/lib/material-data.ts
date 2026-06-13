import { db } from "./db";
import type { Material, MaterialRecord } from "./types";

// ── Material CRUD ──────────────────────────────────────────

export async function getMaterials(): Promise<Material[]> {
  return db.prepare("SELECT * FROM Material ORDER BY CAST(id AS INTEGER) ASC").all() as Material[];
}

export async function getMaterialById(id: string): Promise<Material | null> {
  const row = db.prepare("SELECT * FROM Material WHERE id = ?").get(id) as Material | undefined;
  return row ?? null;
}

export async function createMaterial(
  data: Omit<Material, "id" | "createdAt" | "updatedAt">
): Promise<Material> {
  const now = new Date().toISOString();
  const id = String(Date.now());
  db.prepare(
    `INSERT INTO Material (id, name, category, unit, quantity, unitPrice, minStock, location, createdAt, updatedAt)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
  ).run(id, data.name, data.category, data.unit, data.quantity, data.unitPrice, data.minStock, data.location, now, now);
  return { id, ...data, createdAt: now, updatedAt: now };
}

export async function updateMaterial(
  id: string,
  patch: Partial<Material>
): Promise<Material | null> {
  const existing = db.prepare("SELECT * FROM Material WHERE id = ?").get(id) as Material | undefined;
  if (!existing) return null;

  const now = new Date().toISOString();
  const updated = { ...existing, ...patch, updatedAt: now };

  db.prepare(
    `UPDATE Material SET name=?, category=?, unit=?, quantity=?, unitPrice=?, minStock=?, location=?, updatedAt=? WHERE id=?`
  ).run(updated.name, updated.category, updated.unit, updated.quantity, updated.unitPrice, updated.minStock, updated.location, now, id);

  return updated;
}

export async function deleteMaterial(id: string): Promise<boolean> {
  const result = db.prepare("DELETE FROM Material WHERE id = ?").run(id);
  return result.changes > 0;
}

// ── Material Records CRUD ──────────────────────────────────

export async function getRecords(): Promise<MaterialRecord[]> {
  return db.prepare("SELECT * FROM MaterialRecord ORDER BY createdAt DESC").all() as MaterialRecord[];
}

export async function createRecord(
  data: Omit<MaterialRecord, "id" | "createdAt">
): Promise<MaterialRecord> {
  const id = String(Date.now());
  const createdAt = new Date().toISOString();
  db.prepare(
    `INSERT INTO MaterialRecord (id, materialId, materialName, type, quantity, unitPrice, totalCost, ticketId, remark, operator, createdAt)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
  ).run(id, data.materialId, data.materialName, data.type, data.quantity, data.unitPrice, data.totalCost, data.ticketId ?? null, data.remark, data.operator, createdAt);
  return { id, ...data, createdAt };
}

/** Update material stock quantity and return updated material */
export async function adjustStock(
  materialId: string,
  delta: number
): Promise<Material | null> {
  const material = db.prepare("SELECT * FROM Material WHERE id = ?").get(materialId) as Material | undefined;
  if (!material) return null;
  const newQty = material.quantity + delta;
  if (newQty < 0) return null;

  const now = new Date().toISOString();
  db.prepare("UPDATE Material SET quantity = ?, updatedAt = ? WHERE id = ?").run(newQty, now, materialId);
  return { ...material, quantity: newQty, updatedAt: now };
}
