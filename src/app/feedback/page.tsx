"use client";

import { useState, useEffect, useCallback } from "react";
import type { Ticket } from "@/lib/types";
import { useRequireAuth } from "@/components/session-provider";
import { STATUS_LABELS, STATUS_COLORS } from "@/lib/constants";

export default function FeedbackPage() {
  const { user, loading } = useRequireAuth("submitter");
  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [acting, setActing] = useState<string | null>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [feedbackTexts, setFeedbackTexts] = useState<Record<string, string>>({});

  const fetchTickets = useCallback(async () => {
    const res = await fetch("/api/tickets");
    if (res.ok) {
      const all = await res.json();
      setTickets(all.filter((t: Ticket) => t.status === "waiting_feedback"));
    }
  }, []);

  useEffect(() => {
    if (user) fetchTickets();
  }, [user, fetchTickets]);

  async function handleFeedback(ticketId: string, satisfied: boolean) {
    setActing(ticketId);
    setErrors((e) => ({ ...e, [ticketId]: "" }));

    const feedback = feedbackTexts[ticketId] || "";
    const newStatus = satisfied ? "completed" : "doing";
    const body: Record<string, unknown> = { status: newStatus, satisfied };
    if (feedback.trim()) {
      body.feedback = feedback.trim();
    }

    const res = await fetch(`/api/tickets/${ticketId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });

    if (!res.ok) {
      const err = await res.json();
      setErrors((e) => ({ ...e, [ticketId]: err.error || "操作失败" }));
    }

    setActing(null);
    fetchTickets();
  }

  if (loading || !user) {
    return (
      <div className="flex items-center justify-center min-h-[60vh] text-muted-foreground">
        加载中...
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-3xl px-4 py-8">
      <div className="mb-6">
        <h1 className="text-2xl font-bold">反馈中心</h1>
        <p className="text-sm text-muted-foreground mt-1">
          当前身份: {user.displayName} — 确认维修是否已完成
        </p>
      </div>

      <div>
        <h2 className="text-lg font-semibold mb-3">等待确认 ({tickets.length})</h2>
        {tickets.length === 0 ? (
          <div className="rounded-lg border border-dashed border-border p-8 text-center text-muted-foreground">
            暂无待评价工单
          </div>
        ) : (
          <div className="space-y-3">
            {[...tickets].reverse().map((ticket) => (
              <FeedbackCard
                key={ticket.id}
                ticket={ticket}
                acting={acting === ticket.id}
                error={errors[ticket.id]}
                feedbackText={feedbackTexts[ticket.id] || ""}
                onFeedbackTextChange={(text) =>
                  setFeedbackTexts((prev) => ({ ...prev, [ticket.id]: text }))
                }
                onSatisfied={() => handleFeedback(ticket.id, true)}
                onUnsatisfied={() => handleFeedback(ticket.id, false)}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

function FeedbackCard({
  ticket,
  acting,
  error,
  feedbackText,
  onFeedbackTextChange,
  onSatisfied,
  onUnsatisfied,
}: {
  ticket: Ticket;
  acting: boolean;
  error?: string;
  feedbackText: string;
  onFeedbackTextChange: (text: string) => void;
  onSatisfied: () => void;
  onUnsatisfied: () => void;
}) {
  const statusLabel = STATUS_LABELS[ticket.status] || ticket.status;
  const statusColor = STATUS_COLORS[ticket.status] || "bg-gray-100 text-gray-800";

  return (
    <div className="rounded-lg border border-border bg-card p-4">
      <div className="flex items-start justify-between mb-2">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <h3 className="font-semibold">{ticket.title}</h3>
            <span className={`inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium ${statusColor}`}>
              {statusLabel}
            </span>
          </div>
          <p className="text-sm text-muted-foreground">
            维修员: {ticket.assignee} &nbsp;|&nbsp; 更新于: {new Date(ticket.updatedAt).toLocaleDateString("zh-CN")}
          </p>
        </div>
      </div>

      {error && (
        <div className="rounded-md bg-red-50 border border-red-200 p-2 text-sm text-red-700 mb-3">
          {error}
        </div>
      )}

      <textarea
        placeholder="补充说明（选填）..."
        value={feedbackText}
        onChange={(e) => onFeedbackTextChange(e.target.value)}
        className="w-full rounded-md border border-border bg-background px-3 py-2 text-sm mb-3 min-h-[60px] focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
      />

      <div className="flex gap-3">
        <button
          type="button"
          onClick={onSatisfied}
          disabled={acting}
          className="inline-flex items-center gap-1 rounded-md bg-green-500 text-white px-4 py-1.5 text-sm font-medium hover:bg-green-600 disabled:opacity-50 transition-colors"
        >
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} aria-hidden="true">
            <path strokeLinecap="round" strokeLinejoin="round" d="m4.5 12.75 6 6 9-13.5" />
          </svg>
          已解决
        </button>
        <button
          type="button"
          onClick={onUnsatisfied}
          disabled={acting}
          className="inline-flex items-center gap-1 rounded-md bg-red-500 text-white px-4 py-1.5 text-sm font-medium hover:bg-red-600 disabled:opacity-50 transition-colors"
        >
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} aria-hidden="true">
            <path strokeLinecap="round" strokeLinejoin="round" d="M6 18 18 6M6 6l12 12" />
          </svg>
          未解决
        </button>
      </div>
    </div>
  );
}
