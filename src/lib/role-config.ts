import type { UserRole } from "./types";

export const ROLE_LABELS: Record<UserRole, string> = {
  resident: "住户",
  property_manager: "物业管理员",
  dispatcher: "调度员",
  technician: "维修人员",
  finance_staff: "财务",
  warehouse_manager: "仓库管理员",
};

export const ROLE_ROUTES: Record<UserRole, string> = {
  resident: "/resident",
  property_manager: "/property-manager",
  dispatcher: "/dispatch-center",
  technician: "/technician-portal",
  finance_staff: "/finance-center",
  warehouse_manager: "/warehouse",
};

export const TEST_USERNAMES: Record<UserRole, string> = {
  resident: "zhangsan",
  property_manager: "lisi",
  dispatcher: "wangwu",
  technician: "zhaoliu",
  finance_staff: "qianqi",
  warehouse_manager: "sunba",
};

/** ROLES array for dropdown selects */
export const ROLES_OPTIONS = Object.entries(ROLE_LABELS).map(
  ([value, label]) => ({ value, label })
);
