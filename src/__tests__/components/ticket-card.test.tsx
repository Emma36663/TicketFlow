import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import { TicketCard } from "@/components/ticket-card";
import type { Ticket } from "@/lib/types";

const baseTicket: Ticket = {
  id: "1",
  title: "测试工单",
  description: "这是一条测试描述",
  status: "submitted",
  priority: "high",
  assignee: "",
  assigneeId: "",
  submitter: "张三",
  submitterId: "1",
  dueDate: "",
  createdAt: "2026-05-30T10:00:00.000Z",
  updatedAt: "2026-05-30T10:00:00.000Z",
  materialCost: 0,
  laborCost: 0,
  paymentStatus: "unpaid",
};

describe("TicketCard", () => {
  it("renders ticket title and description", () => {
    render(<TicketCard ticket={baseTicket} />);
    expect(screen.getByText("测试工单")).toBeInTheDocument();
    expect(screen.getByText("这是一条测试描述")).toBeInTheDocument();
  });

  it("shows status in Chinese", () => {
    render(<TicketCard ticket={baseTicket} />);
    expect(screen.getByText("已提交")).toBeInTheDocument();
  });

  it("shows priority in Chinese", () => {
    render(<TicketCard ticket={baseTicket} />);
    expect(screen.getByText("高")).toBeInTheDocument();
  });

  it("shows submitter name", () => {
    render(<TicketCard ticket={baseTicket} />);
    expect(screen.getByText(/张三/)).toBeInTheDocument();
  });

  it("shows assignee when assigned", () => {
    const ticket = { ...baseTicket, assignee: "李四" };
    render(<TicketCard ticket={ticket} />);
    expect(screen.getByText(/李四/)).toBeInTheDocument();
  });

  it("shows overdue indicator for past due date", () => {
    const yesterday = new Date();
    yesterday.setDate(yesterday.getDate() - 1);
    const ticket = { ...baseTicket, dueDate: yesterday.toISOString().split("T")[0] };
    render(<TicketCard ticket={ticket} />);
    expect(screen.getByText(/已逾期/)).toBeInTheDocument();
  });

  it("does not show overdue for completed tickets", () => {
    const yesterday = new Date();
    yesterday.setDate(yesterday.getDate() - 1);
    const ticket: Ticket = {
      ...baseTicket,
      dueDate: yesterday.toISOString().split("T")[0],
      status: "completed",
    };
    render(<TicketCard ticket={ticket} />);
    expect(screen.queryByText(/已逾期/)).not.toBeInTheDocument();
  });

  it("renders action buttons when provided", () => {
    render(
      <TicketCard ticket={baseTicket} actions={<button>操作</button>} />
    );
    expect(screen.getByText("操作")).toBeInTheDocument();
  });
});
