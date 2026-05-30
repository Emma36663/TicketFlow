// ── User Types ──────────────────────────────────────────────
export type UserRole =
  | "resident"
  | "property_manager"
  | "dispatcher"
  | "technician"
  | "finance_staff";

export interface User {
  id: string;
  username: string;
  password: string;
  role: UserRole;
  displayName: string;
}

// ── Ticket Types ──────────────────────────────────────────
export type TicketStatus = "submitted" | "dispatched" | "doing" | "done" | "waiting_feedback" | "completed";
export type TicketPriority = "low" | "medium" | "high";
export type PaymentStatus = "unpaid" | "paid";

export interface Ticket {
  id: string;
  title: string;
  description: string;
  status: TicketStatus;
  priority: TicketPriority;
  assignee: string;
  assigneeId: string;
  submitter: string;
  submitterId: string;
  dueDate: string;
  createdAt: string;
  updatedAt: string;
  materialCost: number;
  laborCost: number;
  paymentStatus: PaymentStatus;
  satisfied?: boolean;
  feedback?: string;
}

// ── Asset Types ─────────────────────────────────────────────
export type AssetStatus = "normal" | "maintenance" | "fault" | "retired";
export type AssetType =
  | "elevator"
  | "air_conditioner"
  | "fire_equipment"
  | "camera"
  | "water_pump"
  | "parking_gate";

export interface Asset {
  id: string;
  name: string;
  type: AssetType;
  location: string;
  status: AssetStatus;
  nextMaintenanceDate: string;
  lastMaintenanceDate: string;
  createdAt: string;
  updatedAt: string;
}
