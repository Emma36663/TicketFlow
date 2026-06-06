"use client";

import { useState, useEffect, useCallback, useMemo } from "react";
import * as Dialog from "@radix-ui/react-dialog";
import Link from "next/link";
import type { Ticket } from "@/lib/types";
import { useRequireAuth } from "@/components/session-provider";
import { useToast } from "@/components/toast";
import { FeedbackCard } from "@/components/feedback-card";

export default function FeedbackPage() {
  const { user, loading } = useRequireAuth("resident");
  const toast = useToast();
  const [allTickets, setAllTickets] = useState<Ticket[]>([]);
  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [returningTickets, setReturningTickets] = useState<Ticket[]>([]);
  const [acting, setActing] = useState<string | null>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [feedbackTexts, setFeedbackTexts] = useState<Record<string, string>>({});
  const [confirmAction, setConfirmAction] = useState<{
    ticketId: string;
    satisfied: boolean;
  } | null>(null);

  const fetchTickets = useCallback(async () => {
    const res = await fetch("/api/tickets");
    if (res.ok) {
      const all: Ticket[] = await res.json();
      setAllTickets(all);
      setTickets(all.filter((t) => t.status === "waiting_feedback"));
      setReturningTickets(all.filter((t) => t.status === "doing" && t.satisfied === false));
    }
  }, []);

  useEffect(() => {
    if (user) {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- fetch data on auth
      fetchTickets();
    }
  }, [user, fetchTickets]);

  async function handleFeedback(ticketId: string, satisfied: boolean) {
    setConfirmAction(null);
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
      toast.error(err.error || "操作失败");
    } else {
      if (satisfied) {
        toast.success("感谢评价，工单已完成");
      } else {
        toast.info("维修人员将重新处理，请耐心等待");
      }
    }

    setActing(null);
    fetchTickets();
  }

  // ── Stats (单次 reduce 优化) ────────────────────────
  const { pending, resolved, returned, lastFeedback } = useMemo(() => {
    let completedCount = 0;
    let returnedCount = 0;
    let latest: Ticket | null = null;

    for (const t of allTickets) {
      if (t.status === "completed") {
        completedCount++;
        if (t.feedback) {
          if (!latest || t.updatedAt > latest.updatedAt) {
            latest = t;
          }
        }
      } else if (t.status === "doing" && t.satisfied === false) {
        returnedCount++;
      }
    }

    return {
      pending: tickets.length,
      resolved: completedCount,
      returned: returnedCount,
      lastFeedback: latest,
    };
  }, [allTickets, tickets.length]);

  const total = pending + resolved + returned;
  const satisfactionRate =
    total > 0 ? Math.round((resolved / total) * 100) : 0;

  if (loading || !user) {
    return (
      <div className="flex items-center justify-center min-h-[60vh] text-muted-foreground">
        加载中...
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-50 to-slate-100 px-4 py-8">
      <div className="mx-auto max-w-3xl">
        {/* ── Header ────────────────────────────── */}
        <div className="mb-6">
          <div className="flex items-end justify-between">
            <h1 className="text-[26px] font-extrabold text-slate-900 tracking-[-0.02em]">
              反馈中心
            </h1>
            <div className="flex items-center gap-1.5 rounded-[10px] border border-slate-200 bg-white px-3 py-1.5 text-xs text-slate-500 shadow-sm">
              <span className="inline-block h-2 w-2 rounded-full bg-green-500" />
              <span>满意度 {satisfactionRate}%</span>
            </div>
          </div>
          <p className="mt-1 text-[13px] text-slate-500">
            {user.displayName} · 确认维修结果
          </p>
        </div>

        {/* ── Stats ─────────────────────────────── */}
        <div className="mb-6 grid grid-cols-3 gap-2.5">
          <div className="rounded-xl border border-slate-200 bg-white p-3.5 shadow-sm">
            <div className="text-[11px] font-medium uppercase tracking-wider text-slate-400">
              待确认
            </div>
            <div className="mt-1 flex items-baseline gap-1">
              <span className="text-[28px] font-extrabold text-amber-500">
                {pending}
              </span>
              <span className="text-xs text-slate-400">个工单</span>
            </div>
          </div>
          <div className="rounded-xl border border-slate-200 bg-white p-3.5 shadow-sm">
            <div className="text-[11px] font-medium uppercase tracking-wider text-slate-400">
              已解决
            </div>
            <div className="mt-1 flex items-baseline gap-1">
              <span className="text-[28px] font-extrabold text-green-500">
                {resolved}
              </span>
              <span className="text-xs text-slate-400">个工单</span>
            </div>
          </div>
          <div className="rounded-xl border border-slate-200 bg-white p-3.5 shadow-sm">
            <div className="text-[11px] font-medium uppercase tracking-wider text-slate-400">
              退回
            </div>
            <div className="mt-1 flex items-baseline gap-1">
              <span className="text-[28px] font-extrabold text-red-500">
                {returned}
              </span>
              <span className="text-xs text-slate-400">个工单</span>
            </div>
          </div>
        </div>

        {/* ── Section title ──────────────────────── */}
        <div className="mb-3.5 flex items-center gap-2">
          <div className="h-[18px] w-[3px] rounded-sm bg-blue-600" />
          <h2 className="text-[15px] font-bold text-slate-900">
            等待确认 ({tickets.length})
          </h2>
        </div>

        {/* ── Ticket list ────────────────────────── */}
        {tickets.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-16 text-slate-400">
            <div className="mb-3 text-4xl">📋</div>
            <p className="text-sm font-medium text-slate-500">
              暂无待评价工单
            </p>
            <p className="mt-1 text-xs text-slate-400">
              维修完成后，工单会出现在这里
            </p>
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
                onSatisfied={() =>
                  setConfirmAction({ ticketId: ticket.id, satisfied: true })
                }
                onUnsatisfied={() =>
                  setConfirmAction({ ticketId: ticket.id, satisfied: false })
                }
              />
            ))}
          </div>
        )}

        {/* ── Returning tickets ─────────────────── */}
        {returningTickets.length > 0 && (
          <>
            <div className="mb-3.5 mt-6 flex items-center gap-2">
              <div className="h-[18px] w-[3px] rounded-sm bg-blue-600" />
              <h2 className="text-[15px] font-bold text-slate-900">
                退回处理中 ({returningTickets.length})
              </h2>
            </div>
            <div className="space-y-3">
              {[...returningTickets].reverse().map((ticket) => (
                <FeedbackCard
                  key={ticket.id}
                  ticket={ticket}
                  acting={false}
                  error={undefined}
                  feedbackText=""
                  onFeedbackTextChange={() => {}}
                  onSatisfied={() => {}}
                  onUnsatisfied={() => {}}
                />
              ))}
            </div>
          </>
        )}

        {/* ── Last feedback ─────────────────────── */}
        {lastFeedback && tickets.length > 0 && (
          <div className="mt-4 flex items-center justify-between rounded-xl border border-slate-200 bg-white p-3.5 shadow-sm">
            <div className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-[10px] bg-gradient-to-br from-blue-50 to-blue-100 text-lg">
                📊
              </div>
              <div>
                <div className="text-[13px] font-semibold text-slate-900">
                  最近反馈
                </div>
                <div className="text-[11px] text-slate-500">
                  &ldquo;{lastFeedback.feedback}&rdquo; —{" "}
                  {new Date(lastFeedback.updatedAt).toLocaleDateString("zh-CN")}
                </div>
              </div>
            </div>
            <Link
              href="/ticket-center"
              className="text-[11px] font-medium text-blue-600 hover:underline"
            >
              查看全部 &rarr;
            </Link>
          </div>
        )}

        {/* ── Confirmation Dialog ──────────────── */}
        <Dialog.Root
          open={confirmAction !== null}
          onOpenChange={(open) => {
            if (!open) setConfirmAction(null);
          }}
        >
          <Dialog.Portal>
            <Dialog.Overlay className="fixed inset-0 bg-black/50 z-50 data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0" />
            <Dialog.Content className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full max-w-sm rounded-lg border border-slate-200 bg-white p-6 shadow-lg z-50">
              <Dialog.Title className="text-base font-semibold text-slate-900">
                操作确认
              </Dialog.Title>
              <Dialog.Description className="mt-2 text-sm text-slate-600">
                {confirmAction?.satisfied
                  ? "确认工单已解决？"
                  : "确认未解决？工单将退回维修人员重新处理"}
              </Dialog.Description>
              <div className="mt-5 flex gap-3 justify-end">
                <Dialog.Close asChild>
                  <button className="rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-50 transition-colors">
                    取消
                  </button>
                </Dialog.Close>
                <button
                  onClick={() => {
                    if (confirmAction) {
                      handleFeedback(
                        confirmAction.ticketId,
                        confirmAction.satisfied
                      );
                    }
                  }}
                  className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700 transition-colors"
                >
                  确认
                </button>
              </div>
            </Dialog.Content>
          </Dialog.Portal>
        </Dialog.Root>
      </div>
    </div>
  );
}
