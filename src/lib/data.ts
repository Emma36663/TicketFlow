import { readFileSync, writeFileSync, existsSync, mkdirSync } from "fs";
import { join } from "path";
import type { Ticket } from "./types";

const DATA_DIR = join(process.cwd(), "data");
const DATA_FILE = join(DATA_DIR, "tickets.json");

function ensureDataFile(): void {
  if (!existsSync(DATA_DIR)) {
    mkdirSync(DATA_DIR, { recursive: true });
  }
  if (!existsSync(DATA_FILE)) {
    const seed: Ticket[] = [
      {
        id: "1",
        title: "会议室投影仪坏了",
        description: "B3 会议室投影仪无法正常开机，需要维修或更换。",
        status: "submitted",
        priority: "medium",
        assignee: "",
        assigneeId: "",
        submitter: "张三(住户)",
        submitterId: "1",
        dueDate: "",
        createdAt: "2026-05-23T10:00:00.000Z",
        updatedAt: "2026-05-23T10:00:00.000Z",
        materialCost: 0,
        laborCost: 0,
        paymentStatus: "unpaid",
      },
      {
        id: "2",
        title: "VPN 连接超时",
        description: "远程办公时 VPN 频繁断连，影响正常工作。",
        status: "dispatched",
        priority: "high",
        assignee: "赵六(维修人员)",
        assigneeId: "4",
        submitter: "张三(住户)",
        submitterId: "1",
        dueDate: "2026-05-25",
        createdAt: "2026-05-22T09:00:00.000Z",
        updatedAt: "2026-05-22T11:00:00.000Z",
        materialCost: 0,
        laborCost: 0,
        paymentStatus: "unpaid",
      },
    ];
    writeFileSync(DATA_FILE, JSON.stringify(seed, null, 2), "utf-8");
  }
}

export function getTickets(): Ticket[] {
  ensureDataFile();
  const raw = readFileSync(DATA_FILE, "utf-8");
  return JSON.parse(raw);
}

export function getTicketById(id: string): Ticket | undefined {
  return getTickets().find((t) => t.id === id);
}

export function createTicket(data: Omit<Ticket, "id" | "status" | "createdAt" | "updatedAt">): Ticket {
  const tickets = getTickets();
  const now = new Date().toISOString();
  const ticket: Ticket = {
    ...data,
    id: `${Date.now()}_${Math.random().toString(36).slice(2, 9)}`,
    status: "submitted",
    createdAt: now,
    updatedAt: now,
    materialCost: data.materialCost ?? 0,
    laborCost: data.laborCost ?? 0,
    paymentStatus: data.paymentStatus ?? "unpaid",
  };
  tickets.push(ticket);
  writeFileSync(DATA_FILE, JSON.stringify(tickets, null, 2), "utf-8");
  return ticket;
}

export function updateTicket(id: string, patch: Partial<Ticket>): Ticket | undefined {
  const tickets = getTickets();
  const idx = tickets.findIndex((t) => t.id === id);
  if (idx === -1) return undefined;
  tickets[idx] = { ...tickets[idx], ...patch, updatedAt: new Date().toISOString() };
  writeFileSync(DATA_FILE, JSON.stringify(tickets, null, 2), "utf-8");
  return tickets[idx];
}
