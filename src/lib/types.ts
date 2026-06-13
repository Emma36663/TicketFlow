// ── User Types ──────────────────────────────────────────────
export type UserRole =
  | "resident"
  | "property_manager"
  | "dispatcher"
  | "technician"
  | "finance_staff"
  | "warehouse_manager";

export type ProblemType = "water" | "electric" | "door" | "elevator" | "hvac" | "other";

export type BuildingType = "building-1" | "building-2" | "building-3";

export interface Attachment {
  name: string;
  type: string;
  size: number;
  /** base64 data URL */
  data?: string;
}

export interface User {
  id: string;
  username: string;
  password: string;
  role: UserRole;
  displayName: string;
  room?: string;
  phone?: string;
  address?: string;
  dingtalkId?: string;
  dingtalkName?: string;
}

// ── Ticket Types ──────────────────────────────────────────
export type TicketStatus = "submitted" | "dispatched" | "doing" | "waiting_feedback" | "completed" | "cancelled";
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
  returnReason?: string;
  room?: string;
  phone?: string;
  problemType?: string;
  address?: string;
  attachments?: Attachment[];
  /** 维修前照片（base64 data URL） */
  beforePhoto?: string;
  /** 维修后照片（base64 data URL） */
  afterPhoto?: string;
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

// ── Material Types ─────────────────────────────────────────────
export type MaterialCategory =
  | "pipe"
  | "valve"
  | "wire"
  | "switch"
  | "paint"
  | "sealant"
  | "tool"
  | "other"
  | "lighting"
  | "plumbing"
  | "electrical"
  | "consumable";

export interface Material {
  id: string;
  name: string;
  category: MaterialCategory;
  unit: string;
  quantity: number;
  unitPrice: number;
  minStock: number;
  location: string;
  createdAt: string;
  updatedAt: string;
}

export type RecordType = "inbound" | "outbound";

export interface MaterialRecord {
  id: string;
  materialId: string;
  materialName: string;
  type: RecordType;
  quantity: number;
  unitPrice: number;
  totalCost: number;
  ticketId?: string;
  remark: string;
  operator: string;
  createdAt: string;
}
