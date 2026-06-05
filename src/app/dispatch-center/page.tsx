"use client";

import { useState, useEffect, useCallback } from "react";
import type { Ticket, TicketPriority } from "@/lib/types";
import { useRequireAuth } from "@/components/session-provider";
import { useToast } from "@/components/toast";
import { TicketCard } from "@/components/ticket-card";

interface TechnicianOption {
  id: string;
  displayName: string;
}

export default function DispatcherPage() {
  const { user, loading } = useRequireAuth("dispatcher");
  const toast = useToast();
  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [technicians, setTechnicians] = useState<TechnicianOption[]>([]);
  const [dispatching, setDispatching] = useState<string | null>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [form, setForm] = useState<{ priority: TicketPriority; assigneeId: string; dueDate: string }>({
    priority: "medium",
    assigneeId: "",
    dueDate: "",
  });

  const fetchTickets = useCallback(async () => {
    const res = await fetch("/api/tickets");
    if (res.ok) {
      const data = await res.json();
      setTickets(data.filter((t: Ticket) => t.status === "submitted" || t.status === "dispatched"));
    }
  }, []);

  const fetchTechnicians = useCallback(async () => {
    const res = await fetch("/api/users/completers");
    if (res.ok) {
      const data = await res.json();
      setTechnicians(data);
      if (data.length > 0) {
        setForm((f) => ({ ...f, assigneeId: data[0].id }));
      }
    }
  }, []);

  useEffect(() => {
    if (user) {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- fetch data on auth
      fetchTickets();
       
      fetchTechnicians();
    }
  }, [user, fetchTickets, fetchTechnicians]);

  async function handleDispatch(ticketId: string) {
    if (!form.assigneeId) {
      setErrors((e) => ({ ...e, [ticketId]: "请先指派维修人员" }));
      return;
    }
    setErrors((e) => ({ ...e, [ticketId]: "" }));
    setDispatching(ticketId);

    const res = await fetch(`/api/tickets/${ticketId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        status: "dispatched",
        priority: form.priority,
        assigneeId: form.assigneeId,
        assignee: technicians.find((c) => c.id === form.assigneeId)?.displayName || "",
        dueDate: form.dueDate,
      }),
    });

    const assigneeName = technicians.find((c) => c.id === form.assigneeId)?.displayName || "";

    if (!res.ok) {
      const body = await res.json();
      setErrors((e) => ({ ...e, [ticketId]: body.error || "调度失败" }));
      toast.error(body.error || "调度失败");
    } else {
      toast.success(`已指派给${assigneeName}`);
    }

    setDispatching(null);
    fetchTickets();
  }

  if (loading || !user) {
    return <div className="flex items-center justify-center min-h-[60vh] text-muted-foreground">加载中...</div>;
  }

  return (
    <div className="mx-auto max-w-3xl px-4 py-8">
      <div className="mb-6">
        <h1 className="text-2xl font-bold">调度员工作台</h1>
        <p className="text-sm text-muted-foreground mt-1">
          当前身份: {user.displayName} — 查看待调度工单，判断优先级并指派维修人员
        </p>
      </div>

      <div>
        <h2 className="text-lg font-semibold mb-3">待调度 ({tickets.length})</h2>
        {tickets.length === 0 ? (
          <div className="rounded-lg border border-dashed border-border p-8 text-center text-muted-foreground">
            没有待调度的工单
          </div>
        ) : (
          <div className="space-y-3">
            {[...tickets].reverse().map((ticket) => (
              <TicketCard
                key={ticket.id}
                ticket={ticket}
                actions={
                  <>
                    {errors[ticket.id] && (
                      <div className="rounded-md bg-red-50 border border-red-200 p-2 text-sm text-red-700 mb-2">
                        {errors[ticket.id]}
                      </div>
                    )}
                    <div className="flex items-end gap-3">
                      <div className="flex-1">
                        <label className="block text-xs text-muted-foreground mb-1">优先级</label>
                        <select
                          value={form.priority}
                          onChange={(e) => setForm((f) => ({ ...f, priority: e.target.value as TicketPriority }))}
                          className="rounded-md border border-border bg-background px-2 py-1 text-sm w-full"
                        >
                          <option value="low">低</option>
                          <option value="medium">中</option>
                          <option value="high">高</option>
                        </select>
                      </div>
                      <div className="flex-1">
                        <label className="block text-xs text-muted-foreground mb-1">指派给 *</label>
                        <select
                          value={form.assigneeId}
                          onChange={(e) => setForm((f) => ({ ...f, assigneeId: e.target.value }))}
                          className="rounded-md border border-border bg-background px-2 py-1 text-sm w-full"
                        >
                          <option value="">-- 选择维修人员 --</option>
                          {technicians.map((c) => (
                            <option key={c.id} value={c.id}>{c.displayName}</option>
                          ))}
                        </select>
                      </div>
                      <div className="flex-1">
                        <label className="block text-xs text-muted-foreground mb-1">到期日期</label>
                        <input
                          type="date"
                          value={form.dueDate}
                          onChange={(e) => setForm((f) => ({ ...f, dueDate: e.target.value }))}
                          className="rounded-md border border-border bg-background px-2 py-1 text-sm w-full"
                        />
                      </div>
                      <button
                        onClick={() => handleDispatch(ticket.id)}
                        disabled={dispatching === ticket.id}
                        className="inline-flex items-center gap-1 rounded-md bg-orange-500 text-white px-4 py-1.5 text-sm font-medium hover:bg-orange-600 disabled:opacity-50 transition-colors"
                      >
                        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                          <path strokeLinecap="round" strokeLinejoin="round" d="M7.5 21 3 16.5m0 0L7.5 12M3 16.5h13.5m0-13.5L21 7.5m0 0L16.5 12M21 7.5H7.5" />
                        </svg>
                        {dispatching === ticket.id ? "调度中..." : "调度"}
                      </button>
                    </div>
                  </>
                }
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
