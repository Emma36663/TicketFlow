import { getDb } from "@/lib/db";
import type { Ticket } from "./types";

function rowToTicket(row: Record<string, unknown>): Ticket {
  return {
    id: row.id as string,
    title: row.title as string,
    description: (row.description as string) || "",
    status: row.status as Ticket["status"],
    priority: row.priority as Ticket["priority"],
    assignee: (row.assignee as string) || "",
    assigneeId: (row.assignee_id as string) || "",
    submitter: row.submitter as string,
    submitterId: row.submitter_id as string,
    dueDate: (row.due_date as string) || "",
    createdAt: row.created_at as string,
    updatedAt: row.updated_at as string,
    materialCost: (row.material_cost as number) || 0,
    laborCost: (row.labor_cost as number) || 0,
    paymentStatus: (row.payment_status as Ticket["paymentStatus"]) || "unpaid",
    satisfied: row.satisfied != null ? (row.satisfied as boolean) : undefined,
    feedback: (row.feedback as string) || undefined,
    returnReason: (row.return_reason as string) || undefined,
    room: (row.room as string) || undefined,
    phone: (row.phone as string) || undefined,
    problemType: (row.problem_type as string) || undefined,
    address: (row.address as string) || undefined,
    beforePhoto: (row.before_photo as string) || undefined,
    afterPhoto: (row.after_photo as string) || undefined,
  };
}

export function getTickets(): Ticket[] {
  const rows = getDb()
    .prepare("SELECT * FROM tickets ORDER BY created_at DESC")
    .all() as Record<string, unknown>[];
  return rows.map(rowToTicket);
}

export function getTicketById(id: string): Ticket | undefined {
  const row = getDb()
    .prepare("SELECT * FROM tickets WHERE id = ?")
    .get(id) as Record<string, unknown> | undefined;
  return row ? rowToTicket(row) : undefined;
}

export function createTicket(
  data: Omit<Ticket, "id" | "status" | "createdAt" | "updatedAt">
): Ticket {
  const db = getDb();
  const id = `${Date.now()}_${Math.random().toString(36).slice(2, 9)}`;
  const now = new Date().toISOString();

  db.prepare(`
    INSERT INTO tickets (id, title, description, status, priority, assignee, assignee_id,
      submitter, submitter_id, due_date, created_at, updated_at,
      material_cost, labor_cost, payment_status,
      room, phone, problem_type, address)
    VALUES (?, ?, ?, 'submitted', ?, ?, ?, ?, ?, ?, ?, ?, 0, 0, 'unpaid', ?, ?, ?, ?)
  `).run(
    id,
    data.title,
    data.description || "",
    data.priority || "medium",
    data.assignee || "",
    data.assigneeId || "",
    data.submitter,
    data.submitterId,
    data.dueDate || "",
    now,
    now,
    data.room || "",
    data.phone || "",
    data.problemType || "",
    data.address || ""
  );

  return getTicketById(id)!;
}

export function updateTicket(
  id: string,
  patch: Partial<Ticket>
): Ticket | undefined {
  const db = getDb();
  const existing = getTicketById(id);
  if (!existing) return undefined;

  const fieldMap: Record<string, string> = {
    title: "title",
    description: "description",
    status: "status",
    priority: "priority",
    assignee: "assignee",
    assigneeId: "assignee_id",
    submitter: "submitter",
    submitterId: "submitter_id",
    dueDate: "due_date",
    materialCost: "material_cost",
    laborCost: "labor_cost",
    paymentStatus: "payment_status",
    satisfied: "satisfied",
    feedback: "feedback",
    returnReason: "return_reason",
    room: "room",
    phone: "phone",
    problemType: "problem_type",
    address: "address",
    beforePhoto: "before_photo",
    afterPhoto: "after_photo",
  };

  const sets: string[] = ["updated_at = ?"];
  const values: unknown[] = [new Date().toISOString()];

  for (const [key, col] of Object.entries(fieldMap)) {
    const k = key as keyof Ticket;
    if (patch[k] !== undefined) {
      sets.push(`${col} = ?`);
      values.push(patch[k]);
    }
  }

  values.push(id);
  db.prepare(`UPDATE tickets SET ${sets.join(", ")} WHERE id = ?`).run(...values);

  return getTicketById(id);
}
