import { getPool, initDb } from "@/lib/db";
import type { Material, MaterialRecord, MaterialCategory, RecordType } from "./types";
import type { RowDataPacket, ResultSetHeader } from "mysql2/promise";

function rowToMaterial(row: Record<string, unknown>): Material {
  return {
    id: row.id as string,
    name: row.name as string,
    category: row.category as MaterialCategory,
    unit: row.unit as string,
    quantity: Number(row.quantity),
    unitPrice: Number(row.unit_price),
    minStock: Number(row.min_stock),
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
    quantity: Number(row.quantity),
    unitPrice: Number(row.unit_price) || 0,
    totalCost: Number(row.total_cost) || 0,
    ticketId: (row.ticket_id as string) || undefined,
    remark: (row.remark as string) || "",
    operator: (row.operator as string) || "",
    createdAt: row.created_at as string,
  };
}

// ── Material CRUD ──────────────────────────────────────────

export async function getMaterials(): Promise<Material[]> {
  await initDb();
  const [rows] = await getPool().execute<RowDataPacket[]>("SELECT * FROM materials ORDER BY created_at DESC");
  return rows.map(rowToMaterial);
}

export async function getMaterialById(id: string): Promise<Material | undefined> {
  await initDb();
  const [rows] = await getPool().execute<RowDataPacket[]>("SELECT * FROM materials WHERE id = ?", [id]);
  return rows[0] ? rowToMaterial(rows[0]) : undefined;
}

export async function createMaterial(
  data: Omit<Material, "id" | "createdAt" | "updatedAt">
): Promise<Material> {
  await initDb();
  const pool = getPool();
  const id = String(Date.now());
  const now = new Date().toISOString();

  await pool.execute(
    `INSERT INTO materials (id, name, category, unit, quantity, unit_price, min_stock, location, created_at, updated_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [id, data.name, data.category, data.unit, data.quantity, data.unitPrice, data.minStock, data.location || "", now, now]
  );

  return (await getMaterialById(id))!;
}

export async function updateMaterial(
  id: string,
  patch: Partial<Material>
): Promise<Material | undefined> {
  await initDb();
  const pool = getPool();
  const existing = await getMaterialById(id);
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
    if (patch[k] !== undefined) { sets.push(`${col} = ?`); values.push(patch[k]); }
  }

  values.push(id);
  await pool.execute(`UPDATE materials SET ${sets.join(", ")} WHERE id = ?`, values);
  return getMaterialById(id);
}

export async function deleteMaterial(id: string): Promise<boolean> {
  await initDb();
  const [result] = await getPool().execute<ResultSetHeader>("DELETE FROM materials WHERE id = ?", [id]);
  return result.affectedRows > 0;
}

// ── Material Records CRUD ──────────────────────────────────

export async function getRecords(): Promise<MaterialRecord[]> {
  await initDb();
  const [rows] = await getPool().execute<RowDataPacket[]>("SELECT * FROM material_records ORDER BY created_at DESC");
  return rows.map(rowToRecord);
}

export async function getRecordsByMaterialId(materialId: string): Promise<MaterialRecord[]> {
  await initDb();
  const [rows] = await getPool().execute<RowDataPacket[]>(
    "SELECT * FROM material_records WHERE material_id = ? ORDER BY created_at DESC", [materialId]
  );
  return rows.map(rowToRecord);
}

export async function createRecord(
  data: Omit<MaterialRecord, "id" | "createdAt">
): Promise<MaterialRecord> {
  await initDb();
  const pool = getPool();
  const id = String(Date.now());
  const now = new Date().toISOString();

  await pool.execute(
    `INSERT INTO material_records (id, material_id, material_name, type, quantity, unit_price, total_cost, ticket_id, remark, operator, created_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [id, data.materialId, data.materialName, data.type,
      data.quantity, data.unitPrice || 0, data.totalCost || 0,
      data.ticketId || "", data.remark || "", data.operator || "", now]
  );

  return {
    ...data, id, createdAt: now,
  };
}

export async function adjustStock(
  materialId: string,
  delta: number
): Promise<Material | undefined> {
  const material = await getMaterialById(materialId);
  if (!material) return undefined;
  const newQty = material.quantity + delta;
  if (newQty < 0) return undefined;
  return updateMaterial(materialId, { quantity: newQty });
}
