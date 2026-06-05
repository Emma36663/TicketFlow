const ROLE_LABELS: Record<string, string> = {
  resident: "住户",
  property_manager: "物业管理员",
  dispatcher: "调度员",
  technician: "维修人员",
  finance_staff: "财务",
};

const ROLE_ROUTES: Record<string, string> = {
  resident: "/resident",
  property_manager: "/property-manager",
  dispatcher: "/dispatch-center",
  technician: "/technician-portal",
  finance_staff: "/finance-center",
};

const STATUS_LABELS: Record<string, string> = {
  submitted: "已提交",
  dispatched: "已调度",
  doing: "进行中",
  done: "已完成",
  waiting_feedback: "等待评价",
  completed: "已确认",
  cancelled: "已撤销",
};

const STATUS_COLORS: Record<string, string> = {
  submitted: "bg-gray-100 text-gray-800",
  dispatched: "bg-blue-100 text-blue-800",
  doing: "bg-yellow-100 text-yellow-800",
  done: "bg-green-100 text-green-800",
  waiting_feedback: "bg-pink-100 text-pink-800",
  completed: "bg-emerald-100 text-emerald-800",
  cancelled: "bg-slate-100 text-slate-500",
};

const PRIORITY_LABELS: Record<string, string> = {
  low: "低",
  medium: "中",
  high: "高",
};

const PRIORITY_COLORS: Record<string, string> = {
  low: "bg-gray-50 text-gray-600",
  medium: "bg-orange-50 text-orange-600",
  high: "bg-red-50 text-red-600",
};

const STATUS_OPTIONS = [
  { value: "", label: "全部状态" },
  { value: "submitted", label: "已提交" },
  { value: "dispatched", label: "已调度" },
  { value: "doing", label: "进行中" },
  { value: "waiting_feedback", label: "等待评价" },
  { value: "completed", label: "已确认" },
  { value: "cancelled", label: "已撤销" },
];

const PRIORITY_OPTIONS = [
  { value: "", label: "全部优先级" },
  { value: "low", label: "低" },
  { value: "medium", label: "中" },
  { value: "high", label: "高" },
];

const PROBLEM_TYPE_LABELS: Record<string, string> = {
  water: "水管/漏水",
  electric: "电路/照明",
  door: "门窗/锁具",
  elevator: "电梯",
  hvac: "空调/暖通",
  other: "其他",
};

const FEEDBACK_STATS_COLORS = {
  pending: "text-amber-500",
  resolved: "text-green-500",
  returned: "text-red-500",
};

export {
  ROLE_LABELS,
  ROLE_ROUTES,
  STATUS_LABELS,
  STATUS_COLORS,
  PRIORITY_LABELS,
  PRIORITY_COLORS,
  STATUS_OPTIONS,
  PRIORITY_OPTIONS,
  PROBLEM_TYPE_LABELS,
  FEEDBACK_STATS_COLORS,
};
