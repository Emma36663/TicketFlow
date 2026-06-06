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

interface FormData {
  priority: TicketPriority;
  assigneeId: string;
  dueDate: string;
}

type Tab = "pending" | "dispatched";

// Extracted DispatchForm for stable reference — avoids full re-render of all cards
function DispatchForm({
  ticketId,
  isRedispatch,
  formData,
  errors,
  technicians,
  onUpdateForm,
  onDispatch,
  onRedispatch,
  onCancelRedispatch,
  dispatching,
  redispatchingLoading,
}: {
  ticketId: string;
  isRedispatch?: boolean;
  formData: FormData;
  errors: Record<string, string>;
  technicians: TechnicianOption[];
  onUpdateForm: (id: string, partial: Partial<FormData>) => void;
  onDispatch: (id: string) => void;
  onRedispatch: (id: string) => void;
  onCancelRedispatch: () => void;
  dispatching: string | null;
  redispatchingLoading: string | null;
}) {
  return (
    <>
      {errors[ticketId] && (
        <div className="rounded-md bg-red-50 border border-red-200 p-2 text-sm text-red-700 mb-2">
          {errors[ticketId]}
        </div>
      )}
      <div className="flex items-end gap-3">
        <div className="flex-1">
          <label className="block text-xs text-muted-foreground mb-1">优先级</label>
          <select
            value={formData.priority}
            onChange={(e) => onUpdateForm(ticketId, { priority: e.target.value as TicketPriority })}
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
            value={formData.assigneeId}
            onChange={(e) => onUpdateForm(ticketId, { assigneeId: e.target.value })}
            className="rounded-md border border-border bg-background px-2 py-1 text-sm w-full"
          >
            <option value="">-- 选择维修人员 --</option>
            {technicians.map((c) => (
              <option key={c.id} value={c.id}>
                {c.displayName}
              </option>
            ))}
          </select>
        </div>
        <div className="flex-1">
          <label className="block text-xs text-muted-foreground mb-1">到期日期</label>
          <input
            type="date"
            value={formData.dueDate}
            onChange={(e) => onUpdateForm(ticketId, { dueDate: e.target.value })}
            className="rounded-md border border-border bg-background px-2 py-1 text-sm w-full"
          />
        </div>
        {isRedispatch ? (
          <>
            <button
              onClick={onCancelRedispatch}
              className="inline-flex items-center gap-1 rounded-md border border-border bg-background px-3 py-1.5 text-sm hover:bg-muted transition-colors whitespace-nowrap"
            >
              取消
            </button>
            <button
              onClick={() => onRedispatch(ticketId)}
              disabled={redispatchingLoading === ticketId}
              className="inline-flex items-center gap-1 rounded-md bg-orange-500 text-white px-4 py-1.5 text-sm font-medium hover:bg-orange-600 disabled:opacity-50 transition-colors whitespace-nowrap"
            >
              {redispatchingLoading === ticketId ? "调度中..." : "确认重新调度"}
            </button>
          </>
        ) : (
          <button
            onClick={() => onDispatch(ticketId)}
            disabled={dispatching === ticketId}
            className="inline-flex items-center gap-1 rounded-md bg-orange-500 text-white px-4 py-1.5 text-sm font-medium hover:bg-orange-600 disabled:opacity-50 transition-colors whitespace-nowrap"
          >
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M7.5 21 3 16.5m0 0L7.5 12M3 16.5h13.5m0-13.5L21 7.5m0 0L16.5 12M21 7.5H7.5" />
            </svg>
            {dispatching === ticketId ? "调度中..." : "调度"}
          </button>
        )}
      </div>
    </>
  );
}

export default function DispatcherPage() {
  const { user, loading } = useRequireAuth("dispatcher");
  const toast = useToast();
  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [technicians, setTechnicians] = useState<TechnicianOption[]>([]);
  const [dispatching, setDispatching] = useState<string | null>(null);
  const [redispatchingLoading, setRedispatchingLoading] = useState<string | null>(null);
  const [redispatching, setRedispatching] = useState<string | null>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [tab, setTab] = useState<Tab>("pending");
  const [formMap, setFormMap] = useState<Record<string, FormData>>({});

  const pendingTickets = tickets.filter((t) => t.status === "submitted");
  const dispatchedTickets = tickets.filter((t) => t.status === "dispatched");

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
    }
  }, []);

  useEffect(() => {
    if (user) {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- fetch data on auth
      fetchTickets();
      fetchTechnicians();
    }
  }, [user, fetchTickets, fetchTechnicians]);

  // Initialize per-ticket form data when tickets or technicians load
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- sync form map from data
    setFormMap((prev) => {
      const next = { ...prev };
      let changed = false;
      for (const ticket of tickets) {
        if (!next[ticket.id]) {
          next[ticket.id] = {
            priority: ticket.priority || "medium",
            assigneeId: ticket.assigneeId || (technicians.length > 0 ? technicians[0].id : ""),
            dueDate: ticket.dueDate || "",
          };
          changed = true;
        }
      }
      return changed ? next : prev;
    });
  }, [tickets, technicians]);

  function updateForm(ticketId: string, partial: Partial<FormData>) {
    setFormMap((prev) => ({
      ...prev,
      [ticketId]: {
        ...(prev[ticketId] || { priority: "medium", assigneeId: "", dueDate: "" }),
        ...partial,
      },
    }));
  }

  function getForm(ticketId: string): FormData {
    return formMap[ticketId] || { priority: "medium", assigneeId: "", dueDate: "" };
  }

  async function handleDispatch(ticketId: string) {
    const f = getForm(ticketId);
    if (!f.assigneeId) {
      setErrors((e) => ({ ...e, [ticketId]: "请先指派维修人员" }));
      return;
    }
    setErrors((e) => ({ ...e, [ticketId]: "" }));
    setDispatching(ticketId);

    const assigneeName = technicians.find((c) => c.id === f.assigneeId)?.displayName || "";

    const res = await fetch(`/api/tickets/${ticketId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        status: "dispatched",
        priority: f.priority,
        assigneeId: f.assigneeId,
        assignee: assigneeName,
        dueDate: f.dueDate,
      }),
    });

    if (!res.ok) {
      const body = await res.json();
      setErrors((e) => ({ ...e, [ticketId]: body.error || "调度失败" }));
      toast.error(body.error || "调度失败");
    } else {
      toast.success(`已指派给${assigneeName}，工单已进入维修阶段`);
      // P1: 乐观本地更新 — 直接更新本地状态
      setTickets((prev) =>
        prev.map((t) =>
          t.id === ticketId
            ? { ...t, status: "dispatched" as const, priority: f.priority, assigneeId: f.assigneeId, assignee: assigneeName, dueDate: f.dueDate }
            : t
        )
      );
    }

    setDispatching(null);
  }

  async function handleRedispatch(ticketId: string) {
    const f = getForm(ticketId);
    if (!f.assigneeId) {
      setErrors((e) => ({ ...e, [ticketId]: "请先指派维修人员" }));
      return;
    }
    setErrors((e) => ({ ...e, [ticketId]: "" }));
    setRedispatchingLoading(ticketId);

    const assigneeName = technicians.find((c) => c.id === f.assigneeId)?.displayName || "";

    const res = await fetch(`/api/tickets/${ticketId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        status: "dispatched",
        priority: f.priority,
        assigneeId: f.assigneeId,
        assignee: assigneeName,
        dueDate: f.dueDate,
      }),
    });

    if (!res.ok) {
      const body = await res.json();
      setErrors((e) => ({ ...e, [ticketId]: body.error || "重新调度失败" }));
      toast.error(body.error || "重新调度失败");
    } else {
      toast.success(`工单已重新指派给${assigneeName}`);
      // P1: 乐观本地更新
      setTickets((prev) =>
        prev.map((t) =>
          t.id === ticketId
            ? { ...t, priority: f.priority, assigneeId: f.assigneeId, assignee: assigneeName, dueDate: f.dueDate }
            : t
        )
      );
    }

    setRedispatchingLoading(null);
    setRedispatching(null);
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
        <h1 className="text-2xl font-bold">调度员工作台</h1>
        <p className="text-sm text-muted-foreground mt-1">
          当前身份: {user.displayName} — 查看待调度工单，判断优先级并指派维修人员
        </p>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 mb-4 border-b border-border">
        <button
          onClick={() => setTab("pending")}
          className={`px-4 py-2 text-sm font-medium border-b-2 transition-colors ${
            tab === "pending"
              ? "border-orange-500 text-orange-600"
              : "border-transparent text-muted-foreground hover:text-foreground"
          }`}
        >
          待调度 ({pendingTickets.length})
        </button>
        <button
          onClick={() => setTab("dispatched")}
          className={`px-4 py-2 text-sm font-medium border-b-2 transition-colors ${
            tab === "dispatched"
              ? "border-orange-500 text-orange-600"
              : "border-transparent text-muted-foreground hover:text-foreground"
          }`}
        >
          已调度 ({dispatchedTickets.length})
        </button>
      </div>

      {/* Pending tab */}
      {tab === "pending" && (
        <div>
          {pendingTickets.length === 0 ? (
            <div className="rounded-lg border border-dashed border-border p-8 text-center text-muted-foreground">
              没有待调度的工单
            </div>
          ) : (
            <div className="space-y-3">
              {[...pendingTickets].reverse().map((ticket) => (
                <TicketCard
                  key={ticket.id}
                  ticket={ticket}
                  actions={
                    <DispatchForm
                      ticketId={ticket.id}
                      formData={getForm(ticket.id)}
                      errors={errors}
                      technicians={technicians}
                      onUpdateForm={updateForm}
                      onDispatch={handleDispatch}
                      onRedispatch={handleRedispatch}
                      onCancelRedispatch={() => setRedispatching(null)}
                      dispatching={dispatching}
                      redispatchingLoading={redispatchingLoading}
                    />
                  }
                />
              ))}
            </div>
          )}
        </div>
      )}

      {/* Dispatched tab */}
      {tab === "dispatched" && (
        <div>
          {dispatchedTickets.length === 0 ? (
            <div className="rounded-lg border border-dashed border-border p-8 text-center text-muted-foreground">
              没有已调度的工单
            </div>
          ) : (
            <div className="space-y-3">
              {[...dispatchedTickets].reverse().map((ticket) => (
                <TicketCard
                  key={ticket.id}
                  ticket={ticket}
                  actions={
                    redispatching === ticket.id ? (
                      <DispatchForm
                        ticketId={ticket.id}
                        isRedispatch
                        formData={getForm(ticket.id)}
                        errors={errors}
                        technicians={technicians}
                        onUpdateForm={updateForm}
                        onDispatch={handleDispatch}
                        onRedispatch={handleRedispatch}
                        onCancelRedispatch={() => setRedispatching(null)}
                        dispatching={dispatching}
                        redispatchingLoading={redispatchingLoading}
                      />
                    ) : (
                      <button
                        onClick={() => setRedispatching(ticket.id)}
                        className="inline-flex items-center gap-1 rounded-md border border-orange-300 text-orange-600 px-3 py-1.5 text-sm font-medium hover:bg-orange-50 transition-colors"
                      >
                        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                          <path strokeLinecap="round" strokeLinejoin="round" d="M16.023 9.348h4.992v-.001M2.985 19.644v-4.992m0 0h4.992m-4.993 0 3.181 3.183a8.25 8.25 0 0 0 13.803-3.7M4.031 9.865a8.25 8.25 0 0 1 13.803-3.7l3.181 3.182" />
                        </svg>
                        重新调度
                      </button>
                    )
                  }
                />
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
