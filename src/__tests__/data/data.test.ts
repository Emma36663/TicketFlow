import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { writeFileSync, unlinkSync, existsSync } from "fs";
import { join } from "path";
import type { Ticket } from "@/lib/types";

const DATA_DIR = join(process.cwd(), "data");
const DATA_FILE = join(DATA_DIR, "tickets.json");

let backup: string | null = null;

function makeDraft(overrides: Partial<Ticket> = {}): Omit<Ticket, "id" | "status" | "createdAt" | "updatedAt"> {
  return {
    title: "test ticket",
    description: "desc",
    priority: "medium",
    assignee: "",
    assigneeId: "",
    submitter: "tester",
    submitterId: "1",
    dueDate: "",
    materialCost: 0,
    laborCost: 0,
    paymentStatus: "unpaid",
    ...overrides,
  };
}

beforeEach(() => {
  if (existsSync(DATA_FILE)) {
    backup = require("fs").readFileSync(DATA_FILE, "utf-8");
  }
  writeFileSync(DATA_FILE, "[]", "utf-8");
});

afterEach(() => {
  if (backup !== null) {
    writeFileSync(DATA_FILE, backup, "utf-8");
  } else if (existsSync(DATA_FILE)) {
    unlinkSync(DATA_FILE);
  }
});

describe("ticket-data", () => {
  describe("createTicket", () => {
    it("creates a ticket with submitted status", async () => {
      const { createTicket } = await import("@/lib/ticket-data");
      const ticket = createTicket(makeDraft({ priority: "high" }));
      expect(ticket.status).toBe("submitted");
      expect(ticket.title).toBe("test ticket");
      expect(ticket.priority).toBe("high");
      expect(ticket.id).toBeTruthy();
      expect(ticket.createdAt).toBeTruthy();
      expect(ticket.updatedAt).toBeTruthy();
    });

    it("auto-generates unique id for each ticket", async () => {
      const { createTicket } = await import("@/lib/ticket-data");
      const t1 = createTicket(makeDraft({ title: "a" }));
      const t2 = createTicket(makeDraft({ title: "b" }));
      expect(t1.id).not.toBe(t2.id);
    });

    it("sets default costs to 0 and payment to unpaid", async () => {
      const { createTicket } = await import("@/lib/ticket-data");
      const ticket = createTicket(makeDraft());
      expect(ticket.materialCost).toBe(0);
      expect(ticket.laborCost).toBe(0);
      expect(ticket.paymentStatus).toBe("unpaid");
    });
  });

  describe("getTickets", () => {
    it("returns all tickets", async () => {
      const { createTicket, getTickets } = await import("@/lib/ticket-data");
      createTicket(makeDraft({ title: "a" }));
      createTicket(makeDraft({ title: "b" }));
      expect(getTickets()).toHaveLength(2);
    });
  });

  describe("getTicketById", () => {
    it("returns ticket by id", async () => {
      const { createTicket, getTicketById } = await import("@/lib/ticket-data");
      const created = createTicket(makeDraft({ title: "find me" }));
      expect(getTicketById(created.id)?.title).toBe("find me");
    });

    it("returns undefined for non-existent id", async () => {
      const { getTicketById } = await import("@/lib/ticket-data");
      expect(getTicketById("nonexistent")).toBeUndefined();
    });
  });

  describe("updateTicket", () => {
    it("updates ticket fields and sets updatedAt", async () => {
      const { createTicket, updateTicket } = await import("@/lib/ticket-data");
      const created = createTicket(makeDraft({ title: "original" }));
      const updated = updateTicket(created.id, {
        status: "doing" as const,
        assignee: "worker",
      });
      expect(updated?.status).toBe("doing");
      expect(updated?.assignee).toBe("worker");
      expect(updated?.title).toBe("original");
      expect(updated?.updatedAt).toBeTruthy();
      expect(updated?.createdAt).toBe(created.createdAt);
    });

    it("returns undefined for non-existent id", async () => {
      const { updateTicket } = await import("@/lib/ticket-data");
      expect(updateTicket("nonexistent", { title: "nope" })).toBeUndefined();
    });
  });
});
