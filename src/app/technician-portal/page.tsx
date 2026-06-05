"use client";

import { useState, useEffect, useCallback } from "react";
import type { Ticket } from "@/lib/types";
import { useRequireAuth } from "@/components/session-provider";
import { useToast } from "@/components/toast";
import { TicketCard } from "@/components/ticket-card";

export default function TechnicianPage() {
  const { user, loading } = useRequireAuth("technician");
  const toast = useToast();
  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [acting, setActing] = useState<string | null>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [costEditing, setCostEditing] = useState<string | null>(null);
  const [costs, setCosts] = useState({ materialCost: "", laborCost: "" });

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

  async function handleAction(ticketId: string, newStatus: string) {
    setActing(ticketId);
    setErrors((e) => ({ ...e, [ticketId]: "" }));

    const body: Record<string, unknown> = { status: newStatus };
    if (newStatus === "waiting_feedback") {
      body.materialCost = parseFloat(costs.materialCost) || 0;
      body.laborCost = parseFloat(costs.laborCost) || 0;
      body.paymentStatus = "unpaid";
    }

    const res = await fetch(`/api/tickets/${ticketId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });

    if (!res.ok) {
      const data = await res.json();
      setErrors((e) => ({ ...e, [ticketId]: data.error || "操作失败" }));
      toast.error(data.error || "操作失败");
    } else {
      if (newStatus === "waiting_feedback") {
        toast.success("工单已完成，等待住户确认");
      } else if (newStatus === "doing") {
        toast.info("维修已开始");
      }
    }

    setActing(null);
    setCostEditing(null);
    fetchTickets();
  }

  if (loading || !user) {
    return <div className="flex items-center justify-center min-h-[60vh] text-muted-foreground">加载中...</div>;
  }

  return (
    <div className="mx-auto max-w-3xl px-4 py-8">
      <div className="mb-6">
        <h1 className="text-2xl font-bold">维修人员工作台</h1>
        <p className="text-sm text-muted-foreground mt-1">
          当前身份: {user.displayName} — 查看分配给你的工单，推进维修进度
        </p>
      </div>

      <div>
        <h2 className="text-lg font-semibold mb-3">我的任务 ({tickets.length})</h2>
        {tickets.length === 0 ? (
          <div className="rounded-lg border border-dashed border-border p-8 text-center text-muted-foreground">
            没有分配给你的工单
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
                    <div className="flex justify-end gap-2">
                      {ticket.status === "dispatched" && (
                        <button
                          onClick={() => handleAction(ticket.id, "doing")}
                          disabled={acting === ticket.id}
                          className="inline-flex items-center gap-1 rounded-md bg-blue-500 text-white px-4 py-1.5 text-sm font-medium hover:bg-blue-600 disabled:opacity-50 transition-colors"
                        >
                          开始维修
                        </button>
                      )}
                      {ticket.status === "doing" && (
                        costEditing === ticket.id ? (
                          <div className="space-y-2 w-full">
                            <div className="flex items-end gap-3">
                              <div className="flex-1">
                                <label className="block text-xs text-muted-foreground mb-1">材料费用</label>
                                <input
                                  type="number"
                                  min="0"
                                  step="0.01"
                                  value={costs.materialCost}
                                  onChange={(e) => setCosts((c) => ({ ...c, materialCost: e.target.value }))}
                                  className="w-full rounded-md border border-border bg-background px-2 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
                                  placeholder="0"
                                />
                              </div>
                              <div className="flex-1">
                                <label className="block text-xs text-muted-foreground mb-1">人工费用</label>
                                <input
                                  type="number"
                                  min="0"
                                  step="0.01"
                                  value={costs.laborCost}
                                  onChange={(e) => setCosts((c) => ({ ...c, laborCost: e.target.value }))}
                                  className="w-full rounded-md border border-border bg-background px-2 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
                                  placeholder="0"
                                />
                              </div>
                            </div>
                            <div className="flex justify-end gap-2">
                              <button
                                onClick={() => setCostEditing(null)}
                                className="rounded-md border border-border px-3 py-1.5 text-sm hover:bg-muted transition-colors"
                              >
                                取消
                              </button>
                              <button
                                onClick={() => handleAction(ticket.id, "waiting_feedback")}
                                disabled={acting === ticket.id}
                                className="inline-flex items-center gap-1 rounded-md bg-green-500 text-white px-4 py-1.5 text-sm font-medium hover:bg-green-600 disabled:opacity-50 transition-colors"
                              >
                                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                                  <path strokeLinecap="round" strokeLinejoin="round" d="m4.5 12.75 6 6 9-13.5" />
                                </svg>
                                确认完成
                              </button>
                            </div>
                          </div>
                        ) : (
                          <div className="flex justify-end gap-2">
                            <button
                              onClick={() => {
                                setCostEditing(ticket.id);
                                setCosts({
                                  materialCost: String(ticket.materialCost || 0),
                                  laborCost: String(ticket.laborCost || 0),
                                });
                              }}
                              className="inline-flex items-center gap-1 rounded-md bg-green-500 text-white px-4 py-1.5 text-sm font-medium hover:bg-green-600 disabled:opacity-50 transition-colors"
                            >
                              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                                <path strokeLinecap="round" strokeLinejoin="round" d="m4.5 12.75 6 6 9-13.5" />
                              </svg>
                              标记完成
                            </button>
                          </div>
                        )
                      )}
                      {(ticket.status === "done" || ticket.status === "waiting_feedback" || ticket.status === "completed") && (
                        <span className="text-sm text-green-600 font-medium">已完成</span>
                      )}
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
