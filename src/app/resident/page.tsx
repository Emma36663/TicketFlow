"use client";

import { useState, useEffect, useCallback, useMemo } from "react";
import Link from "next/link";
import type { Ticket, TicketPriority, TicketStatus } from "@/lib/types";
import { useRequireAuth } from "@/components/session-provider";
import { useToast } from "@/components/toast";
import { TicketCard } from "@/components/ticket-card";
import { ResidentTicketForm } from "@/components/resident-ticket-form";
const TICKET_GROUPS: { key: string; label: string; statuses: TicketStatus[]; color: string }[] = [
  { key: "submitted", label: "待调度", statuses: ["submitted"], color: "border-l-yellow-400" },
  { key: "in_progress", label: "维修中", statuses: ["dispatched", "doing"], color: "border-l-blue-400" },
  { key: "waiting_feedback", label: "待评价", statuses: ["waiting_feedback"], color: "border-l-purple-400" },
  { key: "done", label: "已完成", statuses: ["done", "completed"], color: "border-l-green-400" },
];

export default function ResidentPage() {
  const { user, loading } = useRequireAuth("resident");
  const toast = useToast();
  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [formError, setFormError] = useState("");
  const [expandedGroups, setExpandedGroups] = useState<Record<string, boolean>>({
    submitted: false,
    in_progress: true,
    waiting_feedback: true,
    done: false,
  });
  const [cancelConfirmId, setCancelConfirmId] = useState<string | null>(null);
  const [cancelling, setCancelling] = useState(false);

  const toggleGroup = (key: string) => {
    setExpandedGroups((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const fetchTickets = useCallback(async () => {
    const res = await fetch("/api/tickets");
    if (res.ok) setTickets(await res.json());
  }, []);

  useEffect(() => {
    if (user) {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- fetch data on auth
      fetchTickets();
    }
  }, [user, fetchTickets]);

  async function handleSubmit(data: {
    title: string;
    description: string;
    priority: TicketPriority;
    dueDate: string;
    room: string;
    phone: string;
    problemType: string;
  }) {
    setFormError("");
    const res = await fetch("/api/tickets", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });
    if (!res.ok) {
      const body = await res.json();
      setFormError(body.error || "提交失败");
      toast.error(body.error || "提交失败");
      return;
    }
    toast.success("工单已提交，等待调度员分配");
    fetchTickets();
  }

  async function handleCancel(ticketId: string) {
    setCancelling(true);
    const res = await fetch(`/api/tickets/${ticketId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: "cancelled" }),
    });
    if (!res.ok) {
      const body = await res.json();
      toast.error(body.error || "取消失败");
    } else {
      toast.success("工单已撤销");
    }
    setCancelling(false);
    setCancelConfirmId(null);
    fetchTickets();
  }

  // Group tickets
  const grouped = useMemo(() => {
    return TICKET_GROUPS.map((group) => ({
      ...group,
      tickets: tickets
        .filter((t) => group.statuses.includes(t.status))
        .sort((a, b) => b.createdAt.localeCompare(a.createdAt)),
    }));
  }, [tickets]);

  if (loading || !user) {
    return <div className="flex items-center justify-center min-h-[60vh] text-muted-foreground">加载中...</div>;
  }

  return (
    <div className="mx-auto max-w-3xl px-4 py-8">
      <div className="mb-6">
        <h1 className="text-2xl font-bold">住户服务台</h1>
        <p className="text-sm text-muted-foreground mt-1">
          当前身份: {user.displayName}{user.room ? ` (${user.room})` : ""} — 提交报修请求，跟踪处理进度
        </p>
      </div>

      <div className="mb-8">
        <h2 className="text-lg font-semibold mb-3">提交报修</h2>
        <ResidentTicketForm
          onSubmit={handleSubmit}
          error={formError}
          defaultRoom={user.room}
          defaultPhone={user.phone}
        />
      </div>

      <div>
        <h2 className="text-lg font-semibold mb-3">我的工单 ({tickets.length})</h2>
        {tickets.length === 0 ? (
          <div className="rounded-lg border border-dashed border-border p-8 text-center text-muted-foreground">
            还没有提交过报修工单
          </div>
        ) : (
          <div className="space-y-4">
            {grouped.map((group) => {
              if (group.tickets.length === 0) return null;
              return (
                <div key={group.key}>
                  <button
                    onClick={() => toggleGroup(group.key)}
                    className="flex items-center gap-2 w-full text-left mb-2 group"
                  >
                    <svg
                      className={`w-4 h-4 text-muted-foreground transition-transform ${expandedGroups[group.key] ? "rotate-90" : ""}`}
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                      strokeWidth={2}
                    >
                      <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
                    </svg>
                    <span className="text-sm font-semibold text-foreground">{group.label}</span>
                    <span className="text-xs text-muted-foreground">({group.tickets.length})</span>
                  </button>
                  {expandedGroups[group.key] && (
                    <div className="space-y-3 border-l-2 border-muted pl-4">
                      {group.tickets.map((ticket) => (
                        <TicketCard
                          key={ticket.id}
                          ticket={ticket}
                          actions={
                            <>
                              {ticket.status === "submitted" && (
                                cancelConfirmId === ticket.id ? (
                                  <div className="flex items-center gap-2 justify-end">
                                    <span className="text-sm text-red-600">确认撤销此工单？</span>
                                    <button
                                      onClick={() => setCancelConfirmId(null)}
                                      className="rounded-md border border-border px-3 py-1 text-sm hover:bg-muted"
                                      disabled={cancelling}
                                    >
                                      取消
                                    </button>
                                    <button
                                      onClick={() => handleCancel(ticket.id)}
                                      disabled={cancelling}
                                      className="rounded-md bg-red-500 text-white px-3 py-1 text-sm font-medium hover:bg-red-600 disabled:opacity-50"
                                    >
                                      {cancelling ? "撤销中..." : "确认撤销"}
                                    </button>
                                  </div>
                                ) : (
                                  <div className="flex justify-end">
                                    <button
                                      onClick={() => setCancelConfirmId(ticket.id)}
                                      className="rounded-md border border-red-200 text-red-600 px-3 py-1 text-sm hover:bg-red-50 transition-colors"
                                    >
                                      撤销报修
                                    </button>
                                  </div>
                                )
                              )}
                              {ticket.status === "waiting_feedback" && (
                                <div className="flex justify-end">
                                  <Link
                                    href="/feedback-center"
                                    className="inline-flex items-center gap-1 rounded-md bg-blue-500 text-white px-4 py-1.5 text-sm font-medium hover:bg-blue-600 transition-colors"
                                  >
                                    去评价
                                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                                      <path strokeLinecap="round" strokeLinejoin="round" d="M13.5 4.5 21 12m0 0-7.5 7.5M21 12H3" />
                                    </svg>
                                  </Link>
                                </div>
                              )}
                            </>
                          }
                        />
                      ))}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
