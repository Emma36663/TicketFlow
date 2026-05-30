export const ASSET_STATUS_LABELS: Record<string, string> = {
  normal: "正常运行",
  maintenance: "维护中",
  fault: "故障",
  retired: "已报废",
};

export const ASSET_STATUS_COLORS: Record<string, string> = {
  normal: "bg-green-100 text-green-800",
  maintenance: "bg-yellow-100 text-yellow-800",
  fault: "bg-red-100 text-red-800",
  retired: "bg-gray-100 text-gray-800",
};

export const ASSET_TYPE_LABELS: Record<string, string> = {
  elevator: "电梯",
  air_conditioner: "空调",
  fire_equipment: "消防设备",
  camera: "监控摄像头",
  water_pump: "水泵",
  parking_gate: "停车道闸",
};

export const ASSET_STATUS_TRANSITIONS: Record<string, { label: string; target: string; color: string }[]> = {
  normal: [
    { label: "标记维护", target: "maintenance", color: "bg-yellow-500 hover:bg-yellow-600" },
    { label: "标记故障", target: "fault", color: "bg-red-500 hover:bg-red-600" },
  ],
  maintenance: [
    { label: "恢复正常", target: "normal", color: "bg-green-500 hover:bg-green-600" },
  ],
  fault: [
    { label: "开始维修", target: "maintenance", color: "bg-yellow-500 hover:bg-yellow-600" },
    { label: "恢复正常", target: "normal", color: "bg-green-500 hover:bg-green-600" },
  ],
  retired: [],
};
