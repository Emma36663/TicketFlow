import { getDb } from "./db";
import type { Ticket, Attachment } from "./types";

function rowToTicket(row: Record<string, unknown>): Ticket {
  const satisfied = row.satisfied as number | null;
  return {
    id: row.id as string,
    title: row.title as string,
    description: (row.description as string) || "",
    status: row.status as Ticket["status"],
    priority: row.priority as Ticket["priority"],
    assignee: (row.assignee as string) || "",
    assigneeId: (row.assigneeId as string) || "",
    submitter: row.submitter as string,
    submitterId: row.submitterId as string,
    dueDate: (row.dueDate as string) || "",
    createdAt: row.createdAt as string,
    updatedAt: row.updatedAt as string,
    materialCost: (row.materialCost as number) || 0,
    laborCost: (row.laborCost as number) || 0,
    paymentStatus: row.paymentStatus as Ticket["paymentStatus"],
    satisfied: satisfied === null ? undefined : satisfied === 1,
    feedback: (row.feedback as string) || undefined,
    returnReason: (row.returnReason as string) || undefined,
    room: (row.room as string) || undefined,
    phone: (row.phone as string) || undefined,
    problemType: (row.problemType as string) || undefined,
    address: (row.address as string) || undefined,
    attachments: row.attachments ? (JSON.parse(row.attachments as string) as Attachment[]) : undefined,
    beforePhoto: (row.beforePhoto as string) || undefined,
    afterPhoto: (row.afterPhoto as string) || undefined,
  };
}

export function getTickets(): Ticket[] {
  const rows = getDb().prepare("SELECT * FROM tickets").all() as Record<string, unknown>[];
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
  const now = new Date().toISOString();
  const id = `${Date.now()}_${Math.random().toString(36).slice(2, 9)}`;

  getDb()
    .prepare(
      `INSERT INTO tickets (id, title, description, status, priority, assignee, assigneeId,
        submitter, submitterId, dueDate, createdAt, updatedAt,
        materialCost, laborCost, paymentStatus,
        satisfied, feedback, returnReason, room, phone, problemType, address,
        attachments, beforePhoto, afterPhoto)
       VALUES (?, ?, ?, 'submitted', ?, ?, ?, ?, ?, ?, ?, ?,
           ?, ?, ?,
           ?, ?, ?, ?, ?, ?, ?,
           ?, ?, ?)`
    )
    .run(
      id,
      data.title,
      data.description ?? "",
      data.priority,
      data.assignee ?? "",
      data.assigneeId ?? "",
      data.submitter,
      data.submitterId,
      data.dueDate ?? "",
      now,
      now,
      data.materialCost ?? 0,
      data.laborCost ?? 0,
      data.paymentStatus ?? "unpaid",
      data.satisfied === undefined ? null : data.satisfied ? 1 : 0,
      data.feedback ?? null,
      data.returnReason ?? null,
      data.room ?? null,
      data.phone ?? null,
      data.problemType ?? null,
      data.address ?? null,
      data.attachments ? JSON.stringify(data.attachments) : null,
      data.beforePhoto ?? null,
      data.afterPhoto ?? null,
    );

  return getTicketById(id)!;
}

export function updateTicket(
  id: string,
  patch: Partial<Ticket>
): Ticket | undefined {
  // Read existing record
  const existing = getTicketById(id);
  if (!existing) return undefined;

  const merged = { ...existing, ...patch, updatedAt: new Date().toISOString() };

  getDb()
    .prepare(
      `UPDATE tickets SET title = ?, description = ?, status = ?, priority = ?,
        assignee = ?, assigneeId = ?, submitter = ?, submitterId = ?,
        dueDate = ?, updatedAt = ?,
        materialCost = ?, laborCost = ?, paymentStatus = ?,
        satisfied = ?, feedback = ?, returnReason = ?,
        room = ?, phone = ?, problemType = ?, address = ?,
        attachments = ?, beforePhoto = ?, afterPhoto = ?
       WHERE id = ?`
    )
    .run(
      merged.title,
      merged.description ?? "",
      merged.status,
      merged.priority,
      merged.assignee ?? "",
      merged.assigneeId ?? "",
      merged.submitter,
      merged.submitterId,
      merged.dueDate ?? "",
      merged.updatedAt,
      merged.materialCost ?? 0,
      merged.laborCost ?? 0,
      merged.paymentStatus,
      merged.satisfied === undefined ? null : merged.satisfied ? 1 : 0,
      merged.feedback ?? null,
      merged.returnReason ?? null,
      merged.room ?? null,
      merged.phone ?? null,
      merged.problemType ?? null,
      merged.address ?? null,
      merged.attachments ? JSON.stringify(merged.attachments) : null,
      merged.beforePhoto ?? null,
      merged.afterPhoto ?? null,
      id,
    );

  return getTicketById(id);
}
