"use client";

import { useState, useEffect, useCallback } from "react";
import type { Ticket, TicketPriority } from "@/lib/types";
import { useRequireAuth } from "@/components/session-provider";
import { TicketCard } from "@/components/ticket-card";
import { ResidentTicketForm } from "@/components/resident-ticket-form";

export default function ResidentPage() {
  const { user, loading } = useRequireAuth("resident");
  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [formError, setFormError] = useState("");

  const fetchTickets = useCallback(async () => {
    const res = await fetch("/api/tickets");
    if (res.ok) setTickets(await res.json());
  }, []);

  useEffect(() => {
    if (user) fetchTickets();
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
      return;
    }
    fetchTickets();
  }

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
          <div className="space-y-3">
            {[...tickets].reverse().map((ticket) => (
              <TicketCard key={ticket.id} ticket={ticket} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
