import { NextRequest, NextResponse } from "next/server";
import { getTickets, updateTicket } from "@/lib/data";
import { getUserById } from "@/lib/user-data";
import type { TicketStatus } from "@/lib/types";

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

const VALID_TRANSITIONS: Record<string, TicketStatus[]> = {
  dispatcher: {
    submitted: ["dispatched"],
    dispatched: [],
    doing: [],
    done: [],
    waiting_feedback: [],
    completed: [],
  } as unknown as Record<string, TicketStatus[]>,
  completer: {
    submitted: [],
    dispatched: ["doing"],
    doing: ["waiting_feedback"],
    done: [],
    waiting_feedback: [],
    completed: [],
  } as unknown as Record<string, TicketStatus[]>,
  submitter: {
    submitted: [],
    dispatched: [],
    doing: [],
    done: [],
    waiting_feedback: ["completed", "doing"],
    completed: [],
  } as unknown as Record<string, TicketStatus[]>,
};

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

  // Only completer can set cost fields
  if ((body.materialCost !== undefined || body.laborCost !== undefined) && user.role !== "completer") {
    return NextResponse.json({ error: "仅完成者可填写费用" }, { status: 403 });
  }

  // Only finance_staff can update paymentStatus
  if (body.paymentStatus !== undefined && body.paymentStatus !== ticket.paymentStatus && user.role !== "finance_staff") {
    return NextResponse.json({ error: "仅财务人员可修改支付状态" }, { status: 403 });
  }

  // Dispatcher: require assignee when dispatching
  if (user.role === "dispatcher" && body.status === "dispatched") {
    if (!body.assigneeId) {
      return NextResponse.json({ error: "请先指派完成者" }, { status: 400 });
    }
  }

  const updated = updateTicket(id, body);
  return NextResponse.json(updated);
}
