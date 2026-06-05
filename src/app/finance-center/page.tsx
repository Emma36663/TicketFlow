"use client";

import { useState, useEffect, useCallback, useMemo } from "react";
import type { Ticket } from "@/lib/types";
import { useRequireAuth } from "@/components/session-provider";
import { useToast } from "@/components/toast";

export default function FinancePage() {
  const { user, loading } = useRequireAuth("finance_staff");
  const toast = useToast();
  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [error, setError] = useState("");
  const [acting, setActing] = useState<string | null>(null);
  const [selectedMonth, setSelectedMonth] = useState(() => {
    const now = new Date();
    return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`;
  });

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

  // 显示待评价和已确认的工单（维修人员已上报费用）
  const doneTickets = useMemo(
    () => tickets.filter((t) => t.status === "waiting_feedback" || t.status === "completed"),
    [tickets]
  );

  // 按月筛选
  const monthlyTickets = useMemo(() => {
    if (!selectedMonth) return doneTickets;
    return doneTickets.filter((t) => {
      const date = new Date(t.updatedAt);
      const month = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`;
      return month === selectedMonth;
    });
  }, [doneTickets, selectedMonth]);

  // 月度汇总
  const summary = useMemo(() => {
    const totalMaterial = monthlyTickets.reduce((sum, t) => sum + (t.materialCost || 0), 0);
    const totalLabor = monthlyTickets.reduce((sum, t) => sum + (t.laborCost || 0), 0);
    const total = totalMaterial + totalLabor;
    const paid = monthlyTickets.filter((t) => t.paymentStatus === "paid").length;
    const unpaid = monthlyTickets.filter((t) => t.paymentStatus === "unpaid").length;
    return { totalMaterial, totalLabor, total, paid, unpaid, count: monthlyTickets.length };
  }, [monthlyTickets]);

  // 可选月份列表
  const availableMonths = useMemo(() => {
    const months = new Set<string>();
    doneTickets.forEach((t) => {
      const d = new Date(t.updatedAt);
      months.add(`${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`);
    });
    return Array.from(months).sort().reverse();
  }, [doneTickets]);

  async function handleMarkPaid(ticketId: string) {
    setActing(ticketId);
    setError("");
    const res = await fetch(`/api/tickets/${ticketId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ paymentStatus: "paid" }),
    });
    if (!res.ok) {
      const data = await res.json();
      setError(data.error || "操作失败");
      toast.error(data.error || "操作失败");
      setActing(null);
      fetchTickets();
      return;
    }
    toast.success("工单已标记为已支付");
    setActing(null);
    fetchTickets();
  }

  if (loading || !user) {
    return <div className="flex items-center justify-center min-h-[60vh] text-muted-foreground">加载中...</div>;
  }

  return (
    <div className="mx-auto max-w-3xl px-4 py-8">
      <div className="mb-6">
        <h1 className="text-2xl font-bold">财务中心</h1>
        <p className="text-sm text-muted-foreground mt-1">
          当前身份: {user.displayName} — 查看维修费用报告，管理支付状态
        </p>
      </div>

      {error && (
        <div className="rounded-md bg-red-50 border border-red-200 p-3 text-sm text-red-700 mb-4">
          {error}
        </div>
      )}

      {/* 月度财务报告 */}
      <div className="mb-6">
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-lg font-semibold">月度财务报告</h2>
          {availableMonths.length > 0 && (
            <select
              value={selectedMonth}
              onChange={(e) => setSelectedMonth(e.target.value)}
              className="rounded-md border border-border bg-background px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
            >
              {availableMonths.map((m) => (
                <option key={m} value={m}>{m}</option>
              ))}
            </select>
          )}
        </div>

        {/* 汇总卡片 */}
        <div className="grid grid-cols-3 gap-3 mb-3">
          <div className="rounded-lg border border-border bg-card p-4">
            <p className="text-sm text-muted-foreground">材料费用</p>
            <p className="text-xl font-bold mt-1">¥{summary.totalMaterial.toFixed(2)}</p>
          </div>
          <div className="rounded-lg border border-border bg-card p-4">
            <p className="text-sm text-muted-foreground">人工费用</p>
            <p className="text-xl font-bold mt-1">¥{summary.totalLabor.toFixed(2)}</p>
          </div>
          <div className="rounded-lg border border-border bg-card p-4">
            <p className="text-sm text-muted-foreground">费用总计</p>
            <p className="text-xl font-bold mt-1">¥{summary.total.toFixed(2)}</p>
          </div>
        </div>

        <div className="flex gap-4 text-sm text-muted-foreground">
          <span>
            共 {summary.count} 笔已完成工单
          </span>
          <span className="text-green-600">已支付: {summary.paid} 笔</span>
          <span className="text-yellow-600">未支付: {summary.unpaid} 笔</span>
        </div>
      </div>

      {/* 费用明细 */}
      <div>
        <h2 className="text-lg font-semibold mb-3">费用明细 ({monthlyTickets.length})</h2>
        {monthlyTickets.length === 0 ? (
          <div className="rounded-lg border border-dashed border-border p-8 text-center text-muted-foreground">
            {selectedMonth ? `当前月份没有已完成的工单` : "没有已完成的工单"}
          </div>
        ) : (
          <div className="space-y-3">
            {[...monthlyTickets].reverse().map((ticket) => (
              <div key={ticket.id} className="rounded-lg border border-border bg-card p-4">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex-1 min-w-0">
                    <h3 className="font-medium truncate">{ticket.title}</h3>
                    <p className="text-xs text-muted-foreground mt-1">
                      提交者: {ticket.submitter} | 完成者: {ticket.assignee} | {new Date(ticket.updatedAt).toLocaleDateString("zh-CN")}
                    </p>
                  </div>
                  <span
                    className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium shrink-0 ${
                      ticket.paymentStatus === "paid"
                        ? "bg-green-100 text-green-800"
                        : "bg-yellow-100 text-yellow-800"
                    }`}
                  >
                    {ticket.paymentStatus === "paid" ? "已支付" : "未支付"}
                  </span>
                </div>
                <div className="mt-3 grid grid-cols-3 gap-2 text-sm">
                  <div>
                    <span className="text-muted-foreground">材料费: </span>
                    <span className="font-medium">¥{(ticket.materialCost || 0).toFixed(2)}</span>
                  </div>
                  <div>
                    <span className="text-muted-foreground">人工费: </span>
                    <span className="font-medium">¥{(ticket.laborCost || 0).toFixed(2)}</span>
                  </div>
                  <div>
                    <span className="text-muted-foreground">合计: </span>
                    <span className="font-bold">¥{((ticket.materialCost || 0) + (ticket.laborCost || 0)).toFixed(2)}</span>
                  </div>
                </div>
                {ticket.paymentStatus === "unpaid" && (
                  <div className="mt-3 pt-3 border-t border-border flex justify-end">
                    <button
                      onClick={() => handleMarkPaid(ticket.id)}
                      disabled={acting === ticket.id}
                      className="inline-flex items-center gap-1 rounded-md bg-green-500 text-white px-4 py-1.5 text-sm font-medium hover:bg-green-600 disabled:opacity-50 transition-colors"
                    >
                      标记已支付
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
