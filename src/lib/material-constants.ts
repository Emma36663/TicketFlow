import type { MaterialCategory } from "./types";

export const MATERIAL_CATEGORY_LABELS: Record<MaterialCategory, string> = {
  pipe: "水管",
  valve: "阀门",
  wire: "电线",
  switch: "开关/插座",
  paint: "涂料",
  sealant: "密封胶",
  tool: "工具",
  other: "其他",
  lighting: "照明灯具",
  plumbing: "水暖管件",
  electrical: "电气五金",
  consumable: "维修耗材",
};

export const MATERIAL_UNIT_OPTIONS = [
  { value: "个", label: "个" },
  { value: "米", label: "米" },
  { value: "公斤", label: "公斤" },
  { value: "卷", label: "卷" },
  { value: "升", label: "升" },
  { value: "套", label: "套" },
  { value: "支", label: "支" },
  { value: "箱", label: "箱" },
];

export const RECORD_TYPE_LABELS: Record<string, string> = {
  inbound: "入库",
  outbound: "出库",
};

export const RECORD_TYPE_COLORS: Record<string, string> = {
  inbound: "bg-green-100 text-green-800",
  outbound: "bg-orange-100 text-orange-800",
};
