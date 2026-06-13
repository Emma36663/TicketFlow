import { vi } from "vitest";
import type { Ticket } from "@/lib/types";

let ticketData: typeof import("@/lib/ticket-data") | null = null;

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

beforeEach(async () => {
  process.env.TEST_DB_PATH = ":memory:";
  vi.resetModules();
  ticketData = await import("@/lib/ticket-data");
});

afterEach(async () => {
  const { closeDb } = await import("@/lib/db");
  closeDb();
  delete process.env.TEST_DB_PATH;
});

describe("ticket-data", () => {
  describe("createTicket", () => {
    it("creates a ticket with submitted status", () => {
      const ticket = ticketData!.createTicket(makeDraft({ priority: "high" }));
      expect(ticket.status).toBe("submitted");
      expect(ticket.title).toBe("test ticket");
      expect(ticket.priority).toBe("high");
      expect(ticket.id).toBeTruthy();
      expect(ticket.createdAt).toBeTruthy();
      expect(ticket.updatedAt).toBeTruthy();
    });

    it("auto-generates unique id for each ticket", () => {
      const t1 = ticketData!.createTicket(makeDraft({ title: "a" }));
      const t2 = ticketData!.createTicket(makeDraft({ title: "b" }));
      expect(t1.id).not.toBe(t2.id);
    });

    it("sets default costs to 0 and payment to unpaid", () => {
      const ticket = ticketData!.createTicket(makeDraft());
      expect(ticket.materialCost).toBe(0);
      expect(ticket.laborCost).toBe(0);
      expect(ticket.paymentStatus).toBe("unpaid");
    });
  });

  describe("getTickets", () => {
    it("returns all tickets", () => {
      const before = ticketData!.getTickets().length;
      ticketData!.createTicket(makeDraft({ title: "a" }));
      ticketData!.createTicket(makeDraft({ title: "b" }));
      expect(ticketData!.getTickets()).toHaveLength(before + 2);
    });
  });

  describe("getTicketById", () => {
    it("returns ticket by id", () => {
      const created = ticketData!.createTicket(makeDraft({ title: "find me" }));
      expect(ticketData!.getTicketById(created.id)?.title).toBe("find me");
    });

    it("returns undefined for non-existent id", () => {
      expect(ticketData!.getTicketById("nonexistent")).toBeUndefined();
    });
  });

  describe("updateTicket", () => {
    it("updates ticket fields and sets updatedAt", () => {
      const created = ticketData!.createTicket(makeDraft({ title: "original" }));
      const updated = ticketData!.updateTicket(created.id, {
        status: "doing" as const,
        assignee: "worker",
      });
      expect(updated?.status).toBe("doing");
      expect(updated?.assignee).toBe("worker");
      expect(updated?.title).toBe("original");
      expect(updated?.updatedAt).toBeTruthy();
      expect(updated?.createdAt).toBe(created.createdAt);
    });

    it("returns undefined for non-existent id", () => {
      expect(ticketData!.updateTicket("nonexistent", { title: "nope" })).toBeUndefined();
    });
  });
});
