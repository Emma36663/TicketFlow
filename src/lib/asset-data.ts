import { readFileSync, writeFileSync, existsSync, mkdirSync } from "fs";
import { join } from "path";
import type { Asset } from "./types";

const DATA_DIR = join(process.cwd(), "data");
const DATA_FILE = join(DATA_DIR, "assets.json");

function ensureDataFile(): void {
  if (!existsSync(DATA_DIR)) {
    mkdirSync(DATA_DIR, { recursive: true });
  }
  if (!existsSync(DATA_FILE)) {
    const seed: Asset[] = [
      {
        id: "1",
        name: "A栋1号电梯",
        type: "elevator",
        location: "A栋",
        status: "normal",
        nextMaintenanceDate: "2026-06-15",
        lastMaintenanceDate: "2026-03-15",
        createdAt: "2026-01-10T08:00:00.000Z",
        updatedAt: "2026-03-15T17:00:00.000Z",
      },
      {
        id: "2",
        name: "B栋中央空调",
        type: "air_conditioner",
        location: "B栋机房",
        status: "maintenance",
        nextMaintenanceDate: "2026-06-01",
        lastMaintenanceDate: "2025-12-01",
        createdAt: "2026-01-10T08:00:00.000Z",
        updatedAt: "2026-05-28T10:00:00.000Z",
      },
      {
        id: "3",
        name: "地下车库消防栓A",
        type: "fire_equipment",
        location: "地下一层",
        status: "normal",
        nextMaintenanceDate: "2026-07-01",
        lastMaintenanceDate: "2026-01-01",
        createdAt: "2026-01-10T08:00:00.000Z",
        updatedAt: "2026-01-01T16:00:00.000Z",
      },
      {
        id: "4",
        name: "大门口监控摄像头",
        type: "camera",
        location: "小区大门",
        status: "fault",
        nextMaintenanceDate: "2026-05-25",
        lastMaintenanceDate: "2026-02-20",
        createdAt: "2026-01-10T08:00:00.000Z",
        updatedAt: "2026-05-24T09:00:00.000Z",
      },
      {
        id: "5",
        name: "C栋供水泵",
        type: "water_pump",
        location: "C栋地下室",
        status: "normal",
        nextMaintenanceDate: "2026-08-01",
        lastMaintenanceDate: "2026-02-01",
        createdAt: "2026-01-10T08:00:00.000Z",
        updatedAt: "2026-02-01T14:00:00.000Z",
      },
      {
        id: "6",
        name: "北门停车道闸",
        type: "parking_gate",
        location: "北门入口",
        status: "normal",
        nextMaintenanceDate: "2026-06-20",
        lastMaintenanceDate: "2025-12-20",
        createdAt: "2026-01-10T08:00:00.000Z",
        updatedAt: "2025-12-20T11:00:00.000Z",
      },
      {
        id: "7",
        name: "A栋2号电梯",
        type: "elevator",
        location: "A栋",
        status: "fault",
        nextMaintenanceDate: "2026-05-20",
        lastMaintenanceDate: "2026-03-01",
        createdAt: "2026-01-10T08:00:00.000Z",
        updatedAt: "2026-05-19T08:00:00.000Z",
      },
      {
        id: "8",
        name: "B栋3楼空调机组",
        type: "air_conditioner",
        location: "B栋3层",
        status: "retired",
        nextMaintenanceDate: "",
        lastMaintenanceDate: "2025-06-15",
        createdAt: "2026-01-10T08:00:00.000Z",
        updatedAt: "2026-04-01T10:00:00.000Z",
      },
    ];
    writeFileSync(DATA_FILE, JSON.stringify(seed, null, 2), "utf-8");
  }
}

export function getAssets(): Asset[] {
  ensureDataFile();
  const raw = readFileSync(DATA_FILE, "utf-8");
  return JSON.parse(raw);
}

export function getAssetById(id: string): Asset | undefined {
  return getAssets().find((a) => a.id === id);
}

export function createAsset(
  data: Omit<Asset, "id" | "createdAt" | "updatedAt">
): Asset {
  const assets = getAssets();
  const now = new Date().toISOString();
  const asset: Asset = {
    ...data,
    id: String(Date.now()),
    createdAt: now,
    updatedAt: now,
  };
  assets.push(asset);
  writeFileSync(DATA_FILE, JSON.stringify(assets, null, 2), "utf-8");
  return asset;
}

export function updateAsset(
  id: string,
  patch: Partial<Asset>
): Asset | undefined {
  const assets = getAssets();
  const idx = assets.findIndex((a) => a.id === id);
  if (idx === -1) return undefined;
  assets[idx] = { ...assets[idx], ...patch, updatedAt: new Date().toISOString() };
  writeFileSync(DATA_FILE, JSON.stringify(assets, null, 2), "utf-8");
  return assets[idx];
}

export function deleteAsset(id: string): boolean {
  const assets = getAssets();
  const idx = assets.findIndex((a) => a.id === id);
  if (idx === -1) return false;
  assets.splice(idx, 1);
  writeFileSync(DATA_FILE, JSON.stringify(assets, null, 2), "utf-8");
  return true;
}
