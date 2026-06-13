import { getDb } from "./db";
import type { Asset } from "./types";

function rowToAsset(row: Record<string, unknown>): Asset {
  return {
    id: row.id as string,
    name: row.name as string,
    type: row.type as Asset["type"],
    location: row.location as string,
    status: row.status as Asset["status"],
    nextMaintenanceDate: row.nextMaintenanceDate as string,
    lastMaintenanceDate: row.lastMaintenanceDate as string,
    createdAt: row.createdAt as string,
    updatedAt: row.updatedAt as string,
  };
}

export function getAssets(): Asset[] {
  const rows = getDb().prepare("SELECT * FROM assets").all() as Record<string, unknown>[];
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
  const now = new Date().toISOString();
  const id = String(Date.now());

  getDb()
    .prepare(
      `INSERT INTO assets (id, name, type, location, status, nextMaintenanceDate, lastMaintenanceDate, createdAt, updatedAt)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`
    )
    .run(
      id,
      data.name,
      data.type,
      data.location,
      data.status,
      data.nextMaintenanceDate,
      data.lastMaintenanceDate,
      now,
      now,
    );

  return getAssetById(id)!;
}

export function updateAsset(
  id: string,
  patch: Partial<Asset>
): Asset | undefined {
  const existing = getAssetById(id);
  if (!existing) return undefined;

  const merged = { ...existing, ...patch, updatedAt: new Date().toISOString() };

  getDb()
    .prepare(
      `UPDATE assets SET name = ?, type = ?, location = ?, status = ?,
        nextMaintenanceDate = ?, lastMaintenanceDate = ?, updatedAt = ?
       WHERE id = ?`
    )
    .run(
      merged.name,
      merged.type,
      merged.location,
      merged.status,
      merged.nextMaintenanceDate,
      merged.lastMaintenanceDate,
      merged.updatedAt,
      id,
    );

  return getAssetById(id);
}

export function deleteAsset(id: string): boolean {
  const result = getDb().prepare("DELETE FROM assets WHERE id = ?").run(id);
  return result.changes > 0;
}
