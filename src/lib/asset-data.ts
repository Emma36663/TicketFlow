import { getPool, initDb } from "@/lib/db";
import type { Asset } from "./types";
import type { RowDataPacket, ResultSetHeader } from "mysql2/promise";

function rowToAsset(row: Record<string, unknown>): Asset {
  return {
    id: row.id as string,
    name: row.name as string,
    type: row.type as Asset["type"],
    location: row.location as string,
    status: row.status as Asset["status"],
    nextMaintenanceDate: (row.next_maintenance_date as string) || "",
    lastMaintenanceDate: (row.last_maintenance_date as string) || "",
    createdAt: row.created_at as string,
    updatedAt: row.updated_at as string,
  };
}

export async function getAssets(): Promise<Asset[]> {
  await initDb();
  const [rows] = await getPool().execute<RowDataPacket[]>("SELECT * FROM assets ORDER BY created_at DESC");
  return rows.map(rowToAsset);
}

export async function getAssetById(id: string): Promise<Asset | undefined> {
  await initDb();
  const [rows] = await getPool().execute<RowDataPacket[]>("SELECT * FROM assets WHERE id = ?", [id]);
  return rows[0] ? rowToAsset(rows[0]) : undefined;
}

export async function createAsset(
  data: Omit<Asset, "id" | "createdAt" | "updatedAt">
): Promise<Asset> {
  await initDb();
  const pool = getPool();
  const id = String(Date.now());
  const now = new Date().toISOString();

  await pool.execute(
    `INSERT INTO assets (id, name, type, location, status, next_maintenance_date, last_maintenance_date, created_at, updated_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [id, data.name, data.type, data.location, data.status || "normal",
      data.nextMaintenanceDate || "", data.lastMaintenanceDate || "", now, now]
  );

  return (await getAssetById(id))!;
}

export async function updateAsset(
  id: string,
  patch: Partial<Asset>
): Promise<Asset | undefined> {
  await initDb();
  const pool = getPool();
  const existing = await getAssetById(id);
  if (!existing) return undefined;

  const fieldMap: Record<string, string> = {
    name: "name", type: "type", location: "location", status: "status",
    nextMaintenanceDate: "next_maintenance_date", lastMaintenanceDate: "last_maintenance_date",
  };

  const sets: string[] = ["updated_at = ?"];
  const values: unknown[] = [new Date().toISOString()];

  for (const [key, col] of Object.entries(fieldMap)) {
    const k = key as keyof Asset;
    if (patch[k] !== undefined) { sets.push(`${col} = ?`); values.push(patch[k]); }
  }

  values.push(id);
  await pool.execute(`UPDATE assets SET ${sets.join(", ")} WHERE id = ?`, values);
  return getAssetById(id);
}

export async function deleteAsset(id: string): Promise<boolean> {
  await initDb();
  const [result] = await getPool().execute<ResultSetHeader>("DELETE FROM assets WHERE id = ?", [id]);
  return result.affectedRows > 0;
}
