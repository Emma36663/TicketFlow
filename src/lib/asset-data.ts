import { getDb } from "@/lib/db";
import type { Asset } from "./types";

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

export function getAssets(): Asset[] {
  const rows = getDb()
    .prepare("SELECT * FROM assets ORDER BY created_at DESC")
    .all() as Record<string, unknown>[];
  return rows.map(rowToAsset);
}

export function getAssetById(id: string): Asset | undefined {
  const row = getDb()
    .prepare("SELECT * FROM assets WHERE id = ?")
    .get(id) as Record<string, unknown> | undefined;
  return row ? rowToAsset(row) : undefined;
}

export function createAsset(
  data: Omit<Asset, "id" | "createdAt" | "updatedAt">
): Asset {
  const db = getDb();
  const id = String(Date.now());
  const now = new Date().toISOString();

  db.prepare(`
    INSERT INTO assets (id, name, type, location, status, next_maintenance_date, last_maintenance_date, created_at, updated_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(
    id,
    data.name,
    data.type,
    data.location,
    data.status || "normal",
    data.nextMaintenanceDate || "",
    data.lastMaintenanceDate || "",
    now,
    now
  );

  return getAssetById(id)!;
}

export function updateAsset(
  id: string,
  patch: Partial<Asset>
): Asset | undefined {
  const db = getDb();
  const existing = getAssetById(id);
  if (!existing) return undefined;

  const fieldMap: Record<string, string> = {
    name: "name",
    type: "type",
    location: "location",
    status: "status",
    nextMaintenanceDate: "next_maintenance_date",
    lastMaintenanceDate: "last_maintenance_date",
  };

  const sets: string[] = ["updated_at = ?"];
  const values: unknown[] = [new Date().toISOString()];

  for (const [key, col] of Object.entries(fieldMap)) {
    const k = key as keyof Asset;
    if (patch[k] !== undefined) {
      sets.push(`${col} = ?`);
      values.push(patch[k]);
    }
  }

  values.push(id);
  db.prepare(`UPDATE assets SET ${sets.join(", ")} WHERE id = ?`).run(...values);
  return getAssetById(id);
}

export function deleteAsset(id: string): boolean {
  const result = getDb().prepare("DELETE FROM assets WHERE id = ?").run(id);
  return result.changes > 0;
}
