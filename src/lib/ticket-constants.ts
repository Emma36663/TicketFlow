import { ROLE_LABELS, ROLE_ROUTES } from "./role-config";
import type { TicketStatus, UserRole } from "./types";

// Re-export for backward compatibility
export { ROLE_LABELS, ROLE_ROUTES };

const STATUS_LABELS: Record<string, string> = {
  submitted: "已提交",
  dispatched: "已调度",
  doing: "进行中",
  waiting_feedback: "等待评价",
  completed: "已确认",
  cancelled: "已撤销",
};

const STATUS_COLORS: Record<string, string> = {
  submitted: "bg-gray-100 text-gray-800",
  dispatched: "bg-blue-100 text-blue-800",
  doing: "bg-yellow-100 text-yellow-800",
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

// Dynamic STATUS_OPTIONS from STATUS_LABELS
const STATUS_OPTIONS = [
  { value: "", label: "全部状态" },
  ...Object.entries(STATUS_LABELS).map(([value, label]) => ({
    value,
    label,
  })),
];

// Dynamic PRIORITY_OPTIONS from PRIORITY_LABELS
const PRIORITY_OPTIONS = [
  { value: "", label: "全部优先级" },
  ...Object.entries(PRIORITY_LABELS).map(([value, label]) => ({
    value,
    label,
  })),
];

const BUILDING_LABELS: Record<string, string> = {
  "building-1": "1栋",
  "building-2": "2栋",
  "building-3": "3栋",
};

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

// Centralized state transition rules — single source of truth for all API routes
const VALID_TRANSITIONS: Partial<
  Record<UserRole, Partial<Record<TicketStatus, TicketStatus[]>>>
> = {
  dispatcher: {
    submitted: ["dispatched"],
    dispatched: [],
    doing: [],
    waiting_feedback: [],
    completed: [],
    cancelled: [],
  },
  technician: {
    submitted: [],
    dispatched: ["doing"],
    doing: ["waiting_feedback", "dispatched"],
    waiting_feedback: ["completed"],
    completed: [],
  },
  resident: {
    submitted: ["cancelled"],
    dispatched: [],
    doing: [],
    waiting_feedback: ["completed", "doing"],
    completed: [],
  },
};

export {
  STATUS_LABELS,
  STATUS_COLORS,
  PRIORITY_LABELS,
  PRIORITY_COLORS,
  STATUS_OPTIONS,
  PRIORITY_OPTIONS,
  PROBLEM_TYPE_LABELS,
  BUILDING_LABELS,
  FEEDBACK_STATS_COLORS,
  VALID_TRANSITIONS,
};
