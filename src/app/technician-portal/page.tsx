"use client";

import { useState, useEffect, useCallback, useMemo } from "react";
import type { Ticket } from "@/lib/types";
import { useRequireAuth } from "@/components/session-provider";
import { useToast } from "@/components/toast";
import { TicketCard } from "@/components/ticket-card";

// ── Section Header Component ────────────────────────────

function SectionHeader({
  title,
  count,
  variant,
}: {
  title: string;
  count: number;
  variant: "red" | "blue" | "yellow" | "green" | "gray";
}) {
  const colors: Record<string, string> = {
    red: "text-red-700 border-red-300 bg-red-50",
    blue: "text-blue-700 border-blue-300 bg-blue-50",
    yellow: "text-yellow-700 border-yellow-300 bg-yellow-50",
    green: "text-green-700 border-green-300 bg-green-50",
    gray: "text-gray-500 border-gray-200 bg-gray-50",
  };

  return (
    <div className={`flex items-center gap-2 mb-3 px-3 py-2 rounded-md border ${colors[variant]}`}>
      <h3 className="font-semibold text-sm">{title}</h3>
      <span className="text-xs opacity-75">({count})</span>
    </div>
  );
}

// ── Main Page ────────────────────────────────────────────

export default function TechnicianPage() {
  const { user, loading } = useRequireAuth("technician");
  const toast = useToast();
  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [acting, setActing] = useState<string | null>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [costEditing, setCostEditing] = useState<string | null>(null);
  const [costs, setCosts] = useState({ materialCost: "", laborCost: "" });

  // New state for UX features
  const [returnEditId, setReturnEditId] = useState<string | null>(null);
  const [returnReason, setReturnReason] = useState("");
  const [showAllCompleted, setShowAllCompleted] = useState(false);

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

  // ── Group tickets by status ─────────────────────────────

  const { reworkTickets, pendingTickets, doingTickets, completedTickets } = useMemo(() => {
    const rework: Ticket[] = [];
    const pending: Ticket[] = [];
    const doing: Ticket[] = [];
    const completed: Ticket[] = [];

    for (const t of tickets) {
      if (t.status === "doing" && t.satisfied === false) {
        rework.push(t);
      } else if (t.status === "dispatched") {
        pending.push(t);
      } else if (t.status === "doing") {
        doing.push(t);
      } else if (t.status === "done" || t.status === "waiting_feedback" || t.status === "completed") {
        completed.push(t);
      }
    }

    return {
      reworkTickets: rework.reverse(),
      pendingTickets: pending.reverse(),
      doingTickets: doing.reverse(),
      completedTickets: completed.reverse(),
    };
  }, [tickets]);

  const visibleCompleted = showAllCompleted
    ? completedTickets
    : completedTickets.slice(0, 3);

  // ── Actions ─────────────────────────────────────────────

  async function handleAction(ticketId: string, newStatus: string) {
    setActing(ticketId);
    setErrors((e) => ({ ...e, [ticketId]: "" }));

    const body: Record<string, unknown> = { status: newStatus };
    if (newStatus === "waiting_feedback") {
      const materialCost = parseFloat(costs.materialCost) || 0;
      const laborCost = parseFloat(costs.laborCost) || 0;

      // Fee validation: materialCost + laborCost must be > 0
      if (materialCost + laborCost <= 0) {
        setActing(null);
        toast.error("请填写材料费或人工费，至少一项费用大于 0");
        return;
      }

      body.materialCost = materialCost;
      body.laborCost = laborCost;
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

  async function handleCannotComplete(ticketId: string) {
    if (!returnReason.trim()) {
      toast.error("请填写无法完成的原因");
      return;
    }

    setActing(ticketId);
    const res = await fetch(`/api/tickets/${ticketId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        status: "dispatched",
        returnReason: returnReason.trim(),
      }),
    });

    if (!res.ok) {
      const data = await res.json();
      toast.error(data.error || "操作失败");
    } else {
      toast.info("已退回调度中心，等待重新分配");
      setReturnEditId(null);
      setReturnReason("");
    }

    setActing(null);
    fetchTickets();
  }

  // ── Render Helpers ─────────────────────────────────────

  function renderCannotCompleteInput(ticketId: string) {
    return (
      <div className="space-y-2 w-full">
        <textarea
          value={returnReason}
          onChange={(e) => setReturnReason(e.target.value)}
          placeholder="请填写无法完成的原因..."
          rows={2}
          className="w-full rounded-md border border-border bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-red-500/20 focus:border-red-500"
        />
        <div className="flex justify-end gap-2">
          <button
            onClick={() => {
              setReturnEditId(null);
              setReturnReason("");
            }}
            className="rounded-md border border-border px-3 py-1.5 text-sm hover:bg-muted transition-colors"
          >
            取消
          </button>
          <button
            onClick={() => handleCannotComplete(ticketId)}
            disabled={acting === ticketId}
            className="inline-flex items-center gap-1 rounded-md bg-red-500 text-white px-4 py-1.5 text-sm font-medium hover:bg-red-600 disabled:opacity-50 transition-colors"
          >
            确认退回
          </button>
        </div>
      </div>
    );
  }

  function renderCostEdit(ticket: Ticket) {
    return (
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
            onClick={() => {
              setCostEditing(null);
            }}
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
    );
  }

  function renderDoingActions(ticket: Ticket) {
    if (costEditing === ticket.id) {
      return renderCostEdit(ticket);
    }

    if (returnEditId === ticket.id) {
      return renderCannotCompleteInput(ticket.id);
    }

    return (
      <div className="flex justify-end gap-2">
        <button
          onClick={() => {
            setReturnEditId(ticket.id);
            setReturnReason("");
          }}
          disabled={acting === ticket.id}
          className="inline-flex items-center gap-1 rounded-md border border-red-300 text-red-600 px-4 py-1.5 text-sm font-medium hover:bg-red-50 disabled:opacity-50 transition-colors"
        >
          无法完成
        </button>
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
    );
  }

  function renderActions(ticket: Ticket) {
    // Shared error banner
    const errorBanner = errors[ticket.id] ? (
      <div className="rounded-md bg-red-50 border border-red-200 p-2 text-sm text-red-700 mb-2">
        {errors[ticket.id]}
      </div>
    ) : null;

    const isRework = ticket.status === "doing" && ticket.satisfied === false;

    if (ticket.status === "dispatched") {
      return (
        <>
          {errorBanner}
          <div className="flex justify-end gap-2">
            <button
              onClick={() => handleAction(ticket.id, "doing")}
              disabled={acting === ticket.id}
              className="inline-flex items-center gap-1 rounded-md bg-blue-500 text-white px-4 py-1.5 text-sm font-medium hover:bg-blue-600 disabled:opacity-50 transition-colors"
            >
              开始维修
            </button>
          </div>
        </>
      );
    }

    if (ticket.status === "doing") {
      return (
        <>
          {errorBanner}
          {isRework && ticket.feedback && (
            <div className="rounded-md bg-white border border-red-200 p-2 mb-2 text-sm text-red-800">
              <span className="font-medium">住户反馈：</span>
              {ticket.feedback}
            </div>
          )}
          {renderDoingActions(ticket)}
        </>
      );
    }

    if (ticket.status === "done" || ticket.status === "waiting_feedback" || ticket.status === "completed") {
      return (
        <div className="flex justify-end">
          <span className="text-sm text-green-600 font-medium">已完成</span>
        </div>
      );
    }

    return null;
  }

  // ── Render ──────────────────────────────────────────────

  if (loading || !user) {
    return <div className="flex items-center justify-center min-h-[60vh] text-muted-foreground">加载中...</div>;
  }

  const hasNoTickets = tickets.length === 0;

  return (
    <div className="mx-auto max-w-3xl px-4 py-8">
      <div className="mb-6">
        <h1 className="text-2xl font-bold">维修人员工作台</h1>
        <p className="text-sm text-muted-foreground mt-1">
          当前身份: {user.displayName} — 查看分配给你的工单，推进维修进度
        </p>
      </div>

      {hasNoTickets ? (
        <div className="rounded-lg border border-dashed border-border p-8 text-center text-muted-foreground">
          没有分配给你的工单
        </div>
      ) : (
        <div className="space-y-6">
          {/* ── 需返修（红色高亮） ── */}
          {reworkTickets.length > 0 && (
            <div>
              <SectionHeader title="需返修" count={reworkTickets.length} variant="red" />
              <div className="space-y-3">
                {reworkTickets.map((ticket) => (
                  <div
                    key={ticket.id}
                    className="rounded-lg border-2 border-red-500 bg-red-50 p-3"
                  >
                    <TicketCard ticket={ticket} actions={renderActions(ticket)} />
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* ── 待处理 ── */}
          {pendingTickets.length > 0 && (
            <div>
              <SectionHeader title="待处理" count={pendingTickets.length} variant="blue" />
              <div className="space-y-3">
                {pendingTickets.map((ticket) => (
                  <TicketCard key={ticket.id} ticket={ticket} actions={renderActions(ticket)} />
                ))}
              </div>
            </div>
          )}

          {/* ── 进行中 ── */}
          {doingTickets.length > 0 && (
            <div>
              <SectionHeader title="进行中" count={doingTickets.length} variant="yellow" />
              <div className="space-y-3">
                {doingTickets.map((ticket) => (
                  <TicketCard key={ticket.id} ticket={ticket} actions={renderActions(ticket)} />
                ))}
              </div>
            </div>
          )}

          {/* ── 已完成（折叠） ── */}
          {completedTickets.length > 0 && (
            <div>
              <SectionHeader title="已完成" count={completedTickets.length} variant="green" />
              <div className="space-y-3">
                {visibleCompleted.map((ticket) => (
                  <TicketCard key={ticket.id} ticket={ticket} actions={renderActions(ticket)} />
                ))}
                {completedTickets.length > 3 && !showAllCompleted && (
                  <button
                    onClick={() => setShowAllCompleted(true)}
                    className="w-full rounded-md border border-dashed border-border py-2 text-sm text-muted-foreground hover:bg-muted/50 transition-colors"
                  >
                    查看更多已完成工单 ({completedTickets.length - 3})
                  </button>
                )}
                {showAllCompleted && completedTickets.length > 3 && (
                  <button
                    onClick={() => setShowAllCompleted(false)}
                    className="w-full rounded-md border border-dashed border-border py-2 text-sm text-muted-foreground hover:bg-muted/50 transition-colors"
                  >
                    收起
                  </button>
                )}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
