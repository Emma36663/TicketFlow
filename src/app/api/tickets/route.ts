import { NextRequest, NextResponse } from "next/server";
import { getTickets, createTicket } from "@/lib/data";
import { getUserById } from "@/lib/user-data";

export async function GET(request: NextRequest) {
  const sessionId = request.cookies.get("tf_session")?.value;
  if (!sessionId) {
    return NextResponse.json({ error: "未登录" }, { status: 401 });
  }
  const user = getUserById(sessionId);
  if (!user) {
    return NextResponse.json({ error: "未登录" }, { status: 401 });
  }

  const tickets = getTickets();

  if (user.role === "submitter") {
    return NextResponse.json(tickets.filter((t) => t.submitterId === user.id));
  }
  if (user.role === "technician") {
    return NextResponse.json(tickets.filter((t) => t.assigneeId === user.id));
  }

  return NextResponse.json(tickets);
}

export async function POST(request: NextRequest) {
  const sessionId = request.cookies.get("tf_session")?.value;
  if (!sessionId) {
    return NextResponse.json({ error: "未登录" }, { status: 401 });
  }
  const user = getUserById(sessionId);
  if (!user || user.role !== "submitter") {
    return NextResponse.json({ error: "仅提交者可创建 ticket" }, { status: 403 });
  }

  const body = await request.json();
  const { title, description, priority, dueDate } = body;

  if (!title) {
    return NextResponse.json({ error: "标题不能为空" }, { status: 400 });
  }

  const ticket = createTicket({
    title,
    description: description || "",
    submitter: user.displayName,
    submitterId: user.id,
    priority: priority || "medium",
    assignee: "",
    assigneeId: "",
    dueDate: dueDate || "",
  });

  return NextResponse.json(ticket, { status: 201 });
}
