export type TicketStatus = "submitted" | "dispatched" | "doing" | "done";
export type TicketPriority = "low" | "medium" | "high";
export type UserRole = "submitter" | "dispatcher" | "technician" | "completer";

export interface User {
  id: string;
  username: string;
  password: string;
  role: UserRole;
  displayName: string;
}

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
  materialCost?: number;
  laborCost?: number;
  notes?: {
    author: string;
    text: string;
    createdAt: string;
  }[];
}
