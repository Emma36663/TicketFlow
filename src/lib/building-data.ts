/**
 * 楼栋地址数据库 — Phase 1 mock data
 *
 * 后续 Phase 2 可替换为从 API 加载
 */
export interface Unit {
  id: string;
  name: string;
  rooms: string[];
}

export interface Building {
  id: string;
  name: string;
  units: Unit[];
}

const BUILDINGS: Building[] = [
  {
    id: "building-1",
    name: "1栋",
    units: [
      { id: "1a", name: "A单元", rooms: ["101", "102", "201", "202", "301", "302"] },
      { id: "1b", name: "B单元", rooms: ["101", "102", "201", "202", "301", "302"] },
    ],
  },
  {
    id: "building-2",
    name: "2栋",
    units: [
      { id: "2a", name: "A单元", rooms: ["101", "102", "201", "202", "301", "302", "401"] },
      { id: "2b", name: "B单元", rooms: ["101", "102", "201", "202", "301", "302"] },
    ],
  },
  {
    id: "building-3",
    name: "3栋",
    units: [
      { id: "3a", name: "A单元", rooms: ["101", "102", "103", "201", "202", "203", "301", "302", "303"] },
    ],
  },
  {
    id: "building-4",
    name: "4栋（新）",
    units: [
      { id: "4a", name: "A单元", rooms: ["101", "102", "201", "202", "301", "302"] },
      { id: "4b", name: "B单元", rooms: ["101", "102", "201", "202"] },
    ],
  },
  {
    id: "building-5",
    name: "5栋（新）",
    units: [
      { id: "5a", name: "A单元", rooms: ["101", "102", "201", "202"] },
    ],
  },
];

export function getBuildings(): Building[] {
  return BUILDINGS;
}

export function getBuilding(id: string): Building | undefined {
  return BUILDINGS.find((b) => b.id === id);
}

export function getBuildingLabel(id: string): string {
  return BUILDINGS.find((b) => b.id === id)?.name ?? id;
}

export function getUnits(buildingId: string): Unit[] {
  return getBuilding(buildingId)?.units ?? [];
}
