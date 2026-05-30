"use client";

import { useState, useEffect, useCallback } from "react";
import type { Ticket } from "@/lib/types";
import { useRequireAuth } from "@/components/session-provider";
import { TicketCard } from "@/components/ticket-card";

export default function CompleterPage() {
  const { user, loading } = useRequireAuth("completer");
  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [acting, setActing] = useState<string | null>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const fetchTickets = useCallback(async () => {
    const res = await fetch("/api/tickets");
    if (res.ok) setTickets(await res.json());
  }, []);

  useEffect(() => {
    if (user) {
      void Promise.resolve().then(fetchTickets);
    }
  }, [user, fetchTickets]);

  async function handleAction(ticketId: string, newStatus: string) {
    setActing(ticketId);
    setErrors((e) => ({ ...e, [ticketId]: "" }));

    const res = await fetch(`/api/tickets/${ticketId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: newStatus }),
    });

    if (!res.ok) {
      const body = await res.json();
      setErrors((e) => ({ ...e, [ticketId]: body.error || "操作失败" }));
    }

    setActing(null);
    fetchTickets();
  }

  if (loading || !user) {
    return <div className="flex items-center justify-center min-h-[60vh] text-muted-foreground">加载中...</div>;
  }

  return (
    <div className="mx-auto max-w-3xl px-4 py-8">
      <div className="mb-6">
        <h1 className="text-2xl font-bold">完成者工作台</h1>
        <p className="text-sm text-muted-foreground mt-1">
          当前身份: {user.displayName} — 查看分配给你的 ticket，推进状态到完成
        </p>
      </div>

      <div>
        <h2 className="text-lg font-semibold mb-3">我的任务 ({tickets.length})</h2>
        {tickets.length === 0 ? (
          <div className="rounded-lg border border-dashed border-border p-8 text-center text-muted-foreground">
            没有分配给你的 ticket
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
                          开始处理
                        </button>
                      )}
                      {ticket.status === "doing" && (
                        <button
                          onClick={() => handleAction(ticket.id, "done")}
                          disabled={acting === ticket.id}
                          className="inline-flex items-center gap-1 rounded-md bg-green-500 text-white px-4 py-1.5 text-sm font-medium hover:bg-green-600 disabled:opacity-50 transition-colors"
                        >
                          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                            <path strokeLinecap="round" strokeLinejoin="round" d="m4.5 12.75 6 6 9-13.5" />
                          </svg>
                          标记完成
                        </button>
                      )}
                      {ticket.status === "done" && (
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
