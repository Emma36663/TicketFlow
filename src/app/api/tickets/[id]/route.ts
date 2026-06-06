import { NextRequest, NextResponse } from "next/server";
import { getTickets, updateTicket } from "@/lib/ticket-data";
import { getSessionUser } from "@/lib/auth-utils";
import type { TicketStatus, UserRole } from "@/lib/types";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const user = getSessionUser(request);
  if (!user) {
    return NextResponse.json({ error: "未登录" }, { status: 401 });
  }

  const { id } = await params;
  const ticket = getTickets().find((t) => t.id === id);
  if (!ticket) {
    return NextResponse.json({ error: "工单不存在" }, { status: 404 });
  }

  // Role-based access: residents only see their own, technicians only see assigned
  if (user.role === "resident" && ticket.submitterId !== user.id) {
    return NextResponse.json({ error: "无权访问此工单" }, { status: 403 });
  }
  if (user.role === "technician" && ticket.assigneeId !== user.id) {
    return NextResponse.json({ error: "无权访问此工单" }, { status: 403 });
  }

  return NextResponse.json(ticket);
}

const VALID_TRANSITIONS: Partial<
  Record<UserRole, Partial<Record<TicketStatus, TicketStatus[]>>>
> = {
  dispatcher: {
    submitted: ["dispatched"],
    dispatched: [],
    doing: [],
    waiting_feedback: [],
    completed: [],
    cancelled: [],
  },
  technician: {
    submitted: [],
    dispatched: ["doing"],
    doing: ["waiting_feedback", "dispatched"],
    waiting_feedback: [],
    completed: [],
  },
  resident: {
    submitted: ["cancelled"],
    dispatched: [],
    doing: [],
    waiting_feedback: ["completed", "doing"],
    completed: [],
  },
} as const;

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const user = getSessionUser(request);
  if (!user) {
    return NextResponse.json({ error: "未登录" }, { status: 401 });
  }

  const { id } = await params;
  const body = await request.json();
  const tickets = getTickets();
  const ticket = tickets.find((t) => t.id === id);
  if (!ticket) {
    return NextResponse.json({ error: "工单不存在" }, { status: 404 });
  }

  // If trying to change status, enforce rules
  if (body.status && body.status !== ticket.status) {
    const roleTransitions = VALID_TRANSITIONS[user.role];
    if (!roleTransitions) {
      return NextResponse.json(
        { error: "你没有权限修改状态" },
        { status: 403 }
      );
    }
    const currentTransitions = roleTransitions[ticket.status] || [];
    if (!currentTransitions.includes(body.status)) {
      return NextResponse.json(
        {
          error: `不允许从「${ticket.status}」直接转换到「${body.status}」`,
        },
        { status: 400 }
      );
    }
  }

  // Only technician can set cost fields
  if (
    (body.materialCost !== undefined || body.laborCost !== undefined) &&
    user.role !== "technician"
  ) {
    return NextResponse.json(
      { error: "仅维修人员可填写费用" },
      { status: 403 }
    );
  }

  // Only finance_staff can update paymentStatus
  if (
    body.paymentStatus !== undefined &&
    body.paymentStatus !== ticket.paymentStatus &&
    user.role !== "finance_staff"
  ) {
    return NextResponse.json(
      { error: "仅财务人员可修改支付状态" },
      { status: 403 }
    );
  }

  // Dispatcher: require assignee when dispatching
  if (user.role === "dispatcher" && body.status === "dispatched") {
    if (!body.assigneeId) {
      return NextResponse.json(
        { error: "请先指派维修人员" },
        { status: 400 }
      );
    }
  }

  const updated = updateTicket(id, body);
  return NextResponse.json(updated);
}
