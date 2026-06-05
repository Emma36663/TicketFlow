import { NextRequest, NextResponse } from "next/server";
import { getTickets, updateTicket } from "@/lib/ticket-data";
import { getUserById } from "@/lib/user-data";
import type { TicketStatus, UserRole } from "@/lib/types";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const sessionId = request.cookies.get("tf_session")?.value;
  if (!sessionId) {
    return NextResponse.json({ error: "未登录" }, { status: 401 });
  }
  const user = getUserById(sessionId);
  if (!user) {
    return NextResponse.json({ error: "未登录" }, { status: 401 });
  }

  const { id } = await params;
  const ticket = getTickets().find((t) => t.id === id);
  if (!ticket) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }
  return NextResponse.json(ticket);
}

const VALID_TRANSITIONS: Partial<Record<UserRole, Partial<Record<TicketStatus, TicketStatus[]>>>> = {
  dispatcher: {
    submitted: ["dispatched"],
    dispatched: [],
    doing: [],
    done: [],
    waiting_feedback: [],
    completed: [],
  },
  technician: {
    submitted: [],
    dispatched: ["doing"],
    doing: ["waiting_feedback", "dispatched"],
    done: [],
    waiting_feedback: [],
    completed: [],
  },
  resident: {
    submitted: ["cancelled"],
    dispatched: [],
    doing: [],
    done: [],
    waiting_feedback: ["completed", "doing"],
    completed: [],
  },
} as const;

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const sessionId = request.cookies.get("tf_session")?.value;
  if (!sessionId) {
    return NextResponse.json({ error: "未登录" }, { status: 401 });
  }
  const user = getUserById(sessionId);
  if (!user) {
    return NextResponse.json({ error: "未登录" }, { status: 401 });
  }

  const { id } = await params;
  const body = await request.json();
  const tickets = getTickets();
  const ticket = tickets.find((t) => t.id === id);
  if (!ticket) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  // If trying to change status, enforce rules
  if (body.status && body.status !== ticket.status) {
    const roleTransitions = VALID_TRANSITIONS[user.role];
    if (!roleTransitions) {
      return NextResponse.json({ error: "你没有权限修改状态" }, { status: 403 });
    }
    const currentTransitions = roleTransitions[ticket.status] || [];
    if (!currentTransitions.includes(body.status)) {
      return NextResponse.json(
        { error: `不允许从「${ticket.status}」直接转换到「${body.status}」` },
        { status: 400 }
      );
    }
  }

  // Only technician can set cost fields
  if ((body.materialCost !== undefined || body.laborCost !== undefined) && user.role !== "technician") {
    return NextResponse.json({ error: "仅维修人员可填写费用" }, { status: 403 });
  }

  // Only finance_staff can update paymentStatus
  if (body.paymentStatus !== undefined && body.paymentStatus !== ticket.paymentStatus && user.role !== "finance_staff") {
    return NextResponse.json({ error: "仅财务人员可修改支付状态" }, { status: 403 });
  }

  // Dispatcher: require assignee when dispatching
  if (user.role === "dispatcher" && body.status === "dispatched") {
    if (!body.assigneeId) {
      return NextResponse.json({ error: "请先指派维修人员" }, { status: 400 });
    }
  }

  const updated = updateTicket(id, body);
  return NextResponse.json(updated);
}
