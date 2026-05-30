const STATUS_LABELS: Record<string, string> = {
  submitted: "已提交",
  dispatched: "已调度",
  doing: "进行中",
  done: "已完成",
  waiting_feedback: "等待评价",
  completed: "已确认",
};

const STATUS_COLORS: Record<string, string> = {
  submitted: "bg-gray-100 text-gray-800",
  dispatched: "bg-blue-100 text-blue-800",
  doing: "bg-yellow-100 text-yellow-800",
  done: "bg-green-100 text-green-800",
  waiting_feedback: "bg-pink-100 text-pink-800",
  completed: "bg-emerald-100 text-emerald-800",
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

export { STATUS_LABELS, STATUS_COLORS, PRIORITY_LABELS, PRIORITY_COLORS };
