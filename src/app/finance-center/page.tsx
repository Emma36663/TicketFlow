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

  // 单笔支付确认弹窗
  const [confirmSingleId, setConfirmSingleId] = useState<string | null>(null);
  // 批量支付确认弹窗
  const [confirmBatchOpen, setConfirmBatchOpen] = useState(false);
  // 内联展开详情
  const [expandedTickets, setExpandedTickets] = useState<Set<string>>(new Set());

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
  // 包含 "done" 以便向后兼容旧数据，全局移除 done 后可删掉
  const doneTickets = useMemo(
    () => tickets.filter((t) => t.status === "waiting_feedback" || t.status === "completed" || t.status === "done"),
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

  // 未支付工单列表（用于批量操作）
  const unpaidTickets = useMemo(
    () => monthlyTickets.filter((t) => t.paymentStatus === "unpaid"),
    [monthlyTickets]
  );

  // 未支付总额
  const unpaidTotalAmount = useMemo(
    () => unpaidTickets.reduce((sum, t) => sum + (t.materialCost || 0) + (t.laborCost || 0), 0),
    [unpaidTickets]
  );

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
      return;
    }
    // 乐观本地更新 — 避免全量拉取
    setTickets((prev) =>
      prev.map((t) => (t.id === ticketId ? { ...t, paymentStatus: "paid" as const } : t))
    );
    toast.success(`工单 #${ticketId} 已标记为已支付`);
    setActing(null);
  }

  // 批量标记全部已支付
  async function handleBatchMarkPaid() {
    setConfirmBatchOpen(false);
    setError("");
    let successCount = 0;
    let failCount = 0;
    const paidIds: string[] = [];

    for (const ticket of unpaidTickets) {
      setActing(ticket.id);
      try {
        const res = await fetch(`/api/tickets/${ticket.id}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ paymentStatus: "paid" }),
        });
        if (res.ok) {
          successCount++;
          paidIds.push(ticket.id);
        } else {
          const data = await res.json();
          toast.error(`工单 #${ticket.id} 操作失败: ${data.error || "未知错误"}`);
          failCount++;
        }
      } catch {
        toast.error(`工单 #${ticket.id} 网络错误`);
        failCount++;
      }
    }

    // 乐观本地更新 — 批量标记成功的工单
    if (paidIds.length > 0) {
      const paidSet = new Set(paidIds);
      setTickets((prev) =>
        prev.map((t) => (paidSet.has(t.id) ? { ...t, paymentStatus: "paid" as const } : t))
      );
    }

    setActing(null);
    if (successCount > 0) {
      toast.success(`已成功标记 ${successCount} 笔工单为已支付`);
    }
    if (failCount === 0 && successCount > 0) {
      setError("");
    }
  }

  // 切换工单详情展开
  function toggleExpand(ticketId: string) {
    setExpandedTickets((prev) => {
      const next = new Set(prev);
      if (next.has(ticketId)) {
        next.delete(ticketId);
      } else {
        next.add(ticketId);
      }
      return next;
    });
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
          {summary.unpaid > 0 && (
            <span className="text-orange-500 font-bold text-base">
              未支付总额: ¥{unpaidTotalAmount.toFixed(2)}
            </span>
          )}
        </div>
      </div>

      {/* 费用明细 */}
      <div>
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-lg font-semibold">费用明细 ({monthlyTickets.length})</h2>
          {unpaidTickets.length > 0 && (
            <div className="flex items-center gap-3">
              <span className="text-sm text-orange-500 font-bold">
                未支付总额 ¥{unpaidTotalAmount.toFixed(2)}
              </span>
              <button
                onClick={() => setConfirmBatchOpen(true)}
                disabled={acting !== null}
                className="inline-flex items-center gap-1 rounded-md bg-orange-500 text-white px-4 py-1.5 text-sm font-medium hover:bg-orange-600 disabled:opacity-50 transition-colors"
              >
                一键标记全部已支付 ({unpaidTickets.length})
              </button>
            </div>
          )}
        </div>
        {monthlyTickets.length === 0 ? (
          <div className="rounded-lg border border-dashed border-border p-8 text-center text-muted-foreground">
            {selectedMonth ? `当前月份没有已完成的工单` : "没有已完成的工单"}
          </div>
        ) : (
          <div className="space-y-3">
            {[...monthlyTickets].reverse().map((ticket) => {
              const isExpanded = expandedTickets.has(ticket.id);
              const totalCost = (ticket.materialCost || 0) + (ticket.laborCost || 0);
              return (
                <div key={ticket.id} className="rounded-lg border border-border bg-card p-4">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex-1 min-w-0">
                      <h3
                        onClick={() => toggleExpand(ticket.id)}
                        className={`font-medium cursor-pointer hover:text-primary transition-colors ${
                          isExpanded ? "text-primary underline" : ""
                        }`}
                        title="点击展开详情"
                      >
                        {ticket.title}
                        {isExpanded ? " ▾" : " ▸"}
                      </h3>
                      <p className="text-xs text-muted-foreground mt-1">
                        提交者: {ticket.submitter} | 完成者: {ticket.assignee} | {new Date(ticket.updatedAt).toLocaleDateString("zh-CN")}
                      </p>
                    </div>
                    <span
                      className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium shrink-0 ${
                        ticket.paymentStatus === "paid"
                          ? "bg-green-100 text-green-800"
                          : "bg-orange-100 text-orange-800"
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
                      <span className={`font-bold ${ticket.paymentStatus === "unpaid" ? "text-orange-500" : ""}`}>
                        ¥{totalCost.toFixed(2)}
                      </span>
                    </div>
                  </div>

                  {/* 内联展开详情 */}
                  {isExpanded && (
                    <div className="mt-3 pt-3 border-t border-border space-y-3 animate-fade-in">
                      {/* 工单描述 */}
                      <div>
                        <p className="text-xs text-muted-foreground mb-1 font-medium">工单描述</p>
                        <p className="text-sm whitespace-pre-wrap">{ticket.description || "暂无描述"}</p>
                      </div>

                      {/* 费用明细 */}
                      <div>
                        <p className="text-xs text-muted-foreground mb-1 font-medium">费用明细</p>
                        <div className="rounded-md bg-gray-50 p-3 text-sm space-y-1">
                          <div className="flex justify-between">
                            <span>材料费用</span>
                            <span className="font-medium">¥{(ticket.materialCost || 0).toFixed(2)}</span>
                          </div>
                          <div className="flex justify-between">
                            <span>人工费用</span>
                            <span className="font-medium">¥{(ticket.laborCost || 0).toFixed(2)}</span>
                          </div>
                          <div className="flex justify-between border-t border-gray-200 pt-1 font-bold">
                            <span>合计</span>
                            <span>¥{totalCost.toFixed(2)}</span>
                          </div>
                        </div>
                      </div>

                      {/* 状态时间线 */}
                      <div>
                        <p className="text-xs text-muted-foreground mb-1 font-medium">状态时间线</p>
                        <div className="space-y-1 text-xs">
                          <div className="flex gap-2">
                            <span className="text-muted-foreground shrink-0">提交:</span>
                            <span>{new Date(ticket.createdAt).toLocaleString("zh-CN")}</span>
                          </div>
                          {ticket.dueDate && (
                            <div className="flex gap-2">
                              <span className="text-muted-foreground shrink-0">截止:</span>
                              <span>{new Date(ticket.dueDate).toLocaleString("zh-CN")}</span>
                            </div>
                          )}
                          <div className="flex gap-2">
                            <span className="text-muted-foreground shrink-0">最近更新:</span>
                            <span>{new Date(ticket.updatedAt).toLocaleString("zh-CN")}</span>
                          </div>
                        </div>
                      </div>
                    </div>
                  )}

                  {ticket.paymentStatus === "unpaid" && (
                    <div className="mt-3 pt-3 border-t border-border flex justify-end">
                      <button
                        onClick={() => setConfirmSingleId(ticket.id)}
                        disabled={acting === ticket.id}
                        className="inline-flex items-center gap-1 rounded-md bg-green-500 text-white px-4 py-1.5 text-sm font-medium hover:bg-green-600 disabled:opacity-50 transition-colors"
                      >
                        {acting === ticket.id ? "处理中..." : "标记已支付"}
                      </button>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* 单笔支付确认弹窗 */}
      {confirmSingleId !== null && (
        <ConfirmDialog
          title="确认支付"
          message={`确认将工单 #${confirmSingleId} 标记为已支付？`}
          confirmLabel="确认支付"
          confirmClass="bg-green-500 hover:bg-green-600"
          onConfirm={() => {
            const id = confirmSingleId;
            setConfirmSingleId(null);
            handleMarkPaid(id);
          }}
          onCancel={() => setConfirmSingleId(null)}
        />
      )}

      {/* 批量支付确认弹窗 */}
      {confirmBatchOpen && (
        <ConfirmDialog
          title="批量确认支付"
          message={`确认将当前筛选结果中的 ${unpaidTickets.length} 笔未支付工单（合计 ¥${unpaidTotalAmount.toFixed(2)}）全部标记为已支付？`}
          confirmLabel={`确认全部支付（${unpaidTickets.length} 笔）`}
          confirmClass="bg-orange-500 hover:bg-orange-600"
          onConfirm={handleBatchMarkPaid}
          onCancel={() => setConfirmBatchOpen(false)}
        />
      )}
    </div>
  );
}

// ── 确认弹窗组件 ──────────────────────────────────────

function ConfirmDialog({
  title,
  message,
  confirmLabel,
  confirmClass,
  onConfirm,
  onCancel,
}: {
  title: string;
  message: string;
  confirmLabel: string;
  confirmClass: string;
  onConfirm: () => void;
  onCancel: () => void;
}) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      {/* 遮罩 */}
      <div className="absolute inset-0 bg-black/40" onClick={onCancel} />
      {/* 弹窗 */}
      <div className="relative bg-white rounded-lg shadow-xl max-w-md w-full mx-4 p-6">
        <h3 className="text-lg font-semibold mb-2">{title}</h3>
        <p className="text-sm text-muted-foreground mb-6">{message}</p>
        <div className="flex justify-end gap-3">
          <button
            onClick={onCancel}
            className="rounded-md border border-border bg-background px-4 py-2 text-sm font-medium hover:bg-gray-50 transition-colors"
          >
            取消
          </button>
          <button
            onClick={onConfirm}
            className={`rounded-md text-white px-4 py-2 text-sm font-medium transition-colors ${confirmClass}`}
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}
