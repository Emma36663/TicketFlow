"use client";

import { useState, useEffect, useCallback, useMemo, useRef } from "react";
import type { Ticket, Material } from "@/lib/types";
import { useRequireAuth } from "@/components/session-provider";
import { useToast } from "@/components/toast";
import { TicketCard } from "@/components/ticket-card";

// ── Tab type ──────────────────────────────────────────────

type TabKey = "pending" | "doing" | "completed";

const TABS: { key: TabKey; label: string }[] = [
  { key: "pending", label: "待处理" },
  { key: "doing", label: "进行中" },
  { key: "completed", label: "已完成" },
];

// ── Main Page ────────────────────────────────────────────

export default function TechnicianPage() {
  const { user, loading } = useRequireAuth("technician");
  const toast = useToast();
  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [acting, setActing] = useState<string | null>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [costEditing, setCostEditing] = useState<string | null>(null);
  const [costs, setCosts] = useState({ materialCost: "", laborCost: "" });

  // Tab / UX state
  const [activeTab, setActiveTab] = useState<TabKey>("pending");
  const [returnEditId, setReturnEditId] = useState<string | null>(null);
  const [returnReason, setReturnReason] = useState("");
  const [showAllCompleted, setShowAllCompleted] = useState(false);

  // Photo upload state — use ref to avoid stale closure issues
  const photoPendingRef = useRef<{ ticketId: string; slot: "before" | "after" } | null>(null);
  const photoInputRef = useRef<HTMLInputElement>(null);

  // Material requisition state
  const [materials, setMaterials] = useState<Material[]>([]);
  const [materialReqOpen, setMaterialReqOpen] = useState<string | null>(null); // ticketId
  // Each row: { materialId, qty }
  const [reqRows, setReqRows] = useState<{ materialId: string; qty: string }[]>([]);
  const [reqRemark, setReqRemark] = useState("");

  const fetchTickets = useCallback(async () => {
    const res = await fetch("/api/tickets");
    if (res.ok) setTickets(await res.json());
  }, []);

  const fetchMaterials = useCallback(async () => {
    try {
      const res = await fetch("/api/materials");
      if (res.ok) setMaterials(await res.json());
    } catch {
      // ignore
    }
  }, []);

  useEffect(() => {
    if (user) {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- fetch data on auth
      fetchTickets();
      fetchMaterials();
    }
  }, [user, fetchTickets, fetchMaterials]);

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
      } else if (t.status === "waiting_feedback" || t.status === "completed") {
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

  // ── Tab counts ──────────────────────────────────────────

  const tabCounts: Record<TabKey, number> = useMemo(() => ({
    pending: pendingTickets.length,
    doing: doingTickets.length + reworkTickets.length,
    completed: completedTickets.length,
  }), [pendingTickets.length, doingTickets.length, reworkTickets.length, completedTickets.length]);

  // ── Actions ─────────────────────────────────────────────

  async function handleAction(ticketId: string, newStatus: string) {
    setActing(ticketId);
    setErrors((e) => ({ ...e, [ticketId]: "" }));

    const body: Record<string, unknown> = { status: newStatus };
    if (newStatus === "waiting_feedback") {
      const materialCost = parseFloat(costs.materialCost) || 0;
      const laborCost = parseFloat(costs.laborCost) || 0;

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
        toast.info("已接单，开始维修");
      } else if (newStatus === "completed") {
        toast.success("工单已全部完成");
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

  // ── Photo Upload ────────────────────────────────────────

  /** Trigger the hidden file input for photo selection */
  function triggerPhotoUpload(ticketId: string, slot: "before" | "after") {
    photoPendingRef.current = { ticketId, slot };
    photoInputRef.current?.click();
  }

  async function handlePhotoUpload(ticketId: string, slot: "before" | "after", file: File) {
    setActing(ticketId);
    setErrors((e) => ({ ...e, [ticketId]: "" }));

    const reader = new FileReader();
    const base64 = await new Promise<string>((resolve, reject) => {
      reader.onload = () => resolve(reader.result as string);
      reader.onerror = () => reject(new Error("读取文件失败"));
      reader.readAsDataURL(file);
    });

    const field = slot === "before" ? "beforePhoto" : "afterPhoto";
    const res = await fetch(`/api/tickets/${ticketId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ [field]: base64 }),
    });

    if (!res.ok) {
      const data = await res.json();
      setErrors((e) => ({ ...e, [ticketId]: data.error || "上传失败" }));
      toast.error(data.error || "上传失败");
    } else {
      setTickets((prev) =>
        prev.map((t) => (t.id === ticketId ? { ...t, [field]: base64 } : t))
      );
      toast.success(slot === "before" ? "维修前照片已上传" : "维修后照片已上传");
    }

    setActing(null);
    photoPendingRef.current = null;
  }

  // ── Material Requisition ────────────────────────────────

  function initReqRows() {
    // Start with one empty row, default to first material if available
    setReqRows([{ materialId: materials.length > 0 ? materials[0].id : "", qty: "1" }]);
    setReqRemark("");
  }

  function addReqRow() {
    setReqRows((prev) => [
      ...prev,
      { materialId: materials.length > 0 ? materials[0].id : "", qty: "1" },
    ]);
  }

  function removeReqRow(idx: number) {
    setReqRows((prev) => prev.filter((_, i) => i !== idx));
  }

  function updateReqRow(idx: number, field: "materialId" | "qty", value: string) {
    setReqRows((prev) => prev.map((r, i) => (i === idx ? { ...r, [field]: value } : r)));
  }

  async function handleMaterialRequest(ticketId: string) {
    // Validate all rows
    const validRows: { materialId: string; qty: number }[] = [];
    for (const row of reqRows) {
      const qty = parseFloat(row.qty) || 0;
      if (!row.materialId) {
        toast.error("请为每一行选择材料");
        return;
      }
      if (qty <= 0) {
        toast.error("每一行的数量必须大于0");
        return;
      }
      const material = materials.find((m) => m.id === row.materialId);
      if (!material) {
        toast.error("材料不存在");
        return;
      }
      if (material.quantity < qty) {
        toast.error(`库存不足：${material.name} 仅剩 ${material.quantity}${material.unit}`);
        return;
      }
      validRows.push({ materialId: row.materialId, qty });
    }

    if (validRows.length === 0) {
      toast.error("请至少添加一行材料");
      return;
    }

    setActing(ticketId);
    let successCount = 0;
    let failCount = 0;
    let totalCost = 0;
    const names: string[] = [];

    for (const row of validRows) {
      try {
        const res = await fetch("/api/material-records", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            materialId: row.materialId,
            type: "outbound",
            quantity: row.qty,
            ticketId,
            remark: reqRemark,
          }),
        });

        if (res.ok) {
          const record = await res.json();
          totalCost += record.totalCost;
          const m = materials.find((x) => x.id === row.materialId);
          if (m) names.push(`${m.name} ×${row.qty}${m.unit}`);
          successCount++;
        } else {
          const data = await res.json();
          toast.error(data.error || "领用失败");
          failCount++;
        }
      } catch {
        toast.error("网络错误");
        failCount++;
      }
    }

    if (successCount > 0) {
      toast.success(
        `已领用 ${names.join("、")}，合计 ¥${totalCost.toFixed(2)} 已计入工单`
      );
      fetchTickets();
      fetchMaterials();
    }

    setActing(null);
    setMaterialReqOpen(null);
    setReqRows([]);
  }

  // ── Render Helpers ─────────────────────────────────────

  function renderPhotoSection(ticket: Ticket) {
    return (
      <div>
        <div className="grid grid-cols-2 gap-3">
          {/* 维修前 */}
          <div className="rounded-md border border-border bg-gray-50/50 p-2">
            <p className="text-xs text-muted-foreground mb-1 font-medium">维修前</p>
            {ticket.beforePhoto ? (
              <div className="relative">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={ticket.beforePhoto}
                  alt="维修前照片"
                  className="w-full h-24 object-cover rounded"
                />
                <button
                  onClick={() => triggerPhotoUpload(ticket.id, "before")}
                  disabled={acting === ticket.id}
                  className="mt-1 text-xs text-primary hover:underline disabled:opacity-50"
                >
                  更换照片
                </button>
              </div>
            ) : (
              <button
                onClick={() => triggerPhotoUpload(ticket.id, "before")}
                disabled={acting === ticket.id}
                className="w-full h-24 flex items-center justify-center rounded border border-dashed border-border text-xs text-muted-foreground hover:border-primary hover:text-primary transition-colors disabled:opacity-50"
              >
                <svg className="w-5 h-5 mr-1" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
                </svg>
                上传照片
              </button>
            )}
          </div>

          {/* 维修后 */}
          <div className="rounded-md border border-border bg-gray-50/50 p-2">
            <p className="text-xs text-muted-foreground mb-1 font-medium">维修后</p>
            {ticket.afterPhoto ? (
              <div className="relative">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={ticket.afterPhoto}
                  alt="维修后照片"
                  className="w-full h-24 object-cover rounded"
                />
                <button
                  onClick={() => triggerPhotoUpload(ticket.id, "after")}
                  disabled={acting === ticket.id}
                  className="mt-1 text-xs text-primary hover:underline disabled:opacity-50"
                >
                  更换照片
                </button>
              </div>
            ) : (
              <button
                onClick={() => triggerPhotoUpload(ticket.id, "after")}
                disabled={acting === ticket.id}
                className="w-full h-24 flex items-center justify-center rounded border border-dashed border-border text-xs text-muted-foreground hover:border-primary hover:text-primary transition-colors disabled:opacity-50"
              >
                <svg className="w-5 h-5 mr-1" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
                </svg>
                上传照片
              </button>
            )}
          </div>
        </div>
      </div>
    );
  }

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
    );
  }

  function renderDoingActions(ticket: Ticket) {
    if (costEditing === ticket.id) return renderCostEdit(ticket);
    if (returnEditId === ticket.id) return renderCannotCompleteInput(ticket.id);

    const isMaterialReqOpen = materialReqOpen === ticket.id;

    return (
      <div>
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
              if (isMaterialReqOpen) {
                setMaterialReqOpen(null);
              } else {
                setMaterialReqOpen(ticket.id);
                initReqRows();
              }
            }}
            disabled={acting === ticket.id}
            className="inline-flex items-center gap-1 rounded-md border border-amber-400 text-amber-700 px-4 py-1.5 text-sm font-medium hover:bg-amber-50 disabled:opacity-50 transition-colors"
          >
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="m21 21-5.197-5.197m0 0A7.5 7.5 0 1 0 5.196 5.196a7.5 7.5 0 0 0 10.607 10.607Z" />
            </svg>
            材料领用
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

        {/* Material requisition panel */}
        {isMaterialReqOpen && (
          <div className="mt-3 p-3 rounded-md border border-amber-200 bg-amber-50/50">
            <div className="flex items-center justify-between mb-2">
              <p className="text-xs text-muted-foreground font-medium">
                为该工单领用仓库材料，费用自动计入
              </p>
              <button
                onClick={addReqRow}
                className="inline-flex items-center gap-1 text-xs text-amber-700 hover:text-amber-900 font-medium transition-colors"
              >
                <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
                </svg>
                添加行
              </button>
            </div>

            {/* Material rows */}
            <div className="space-y-1.5 mb-2">
              {reqRows.map((row, idx) => {
                const mat = materials.find((m) => m.id === row.materialId);
                const rowCost = mat ? mat.unitPrice * (parseFloat(row.qty) || 0) : 0;
                return (
                  <div key={idx} className="flex items-start gap-2">
                    <div className="flex-1">
                      {idx === 0 && <label className="block text-xs text-muted-foreground mb-1">材料</label>}
                      <select
                        value={row.materialId}
                        onChange={(e) => updateReqRow(idx, "materialId", e.target.value)}
                        className="w-full rounded-md border border-border bg-background px-2 py-1.5 text-xs focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
                      >
                        {materials.map((m) => (
                          <option key={m.id} value={m.id}>
                            {m.name} (¥{m.unitPrice}/{m.unit})
                          </option>
                        ))}
                      </select>
                    </div>
                    <div style={{ width: 72 }}>
                      {idx === 0 && <label className="block text-xs text-muted-foreground mb-1">数量</label>}
                      <input
                        type="number"
                        min="1"
                        value={row.qty}
                        onChange={(e) => updateReqRow(idx, "qty", e.target.value)}
                        className="w-full rounded-md border border-border bg-background px-2 py-1.5 text-xs focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
                      />
                    </div>
                    <div style={{ width: 56 }}>
                      {idx === 0 && <label className="block text-xs text-muted-foreground mb-1">金额</label>}
                      <div className="text-xs text-muted-foreground py-1.5">
                        ¥{rowCost.toFixed(2)}
                      </div>
                    </div>
                    <div style={{ width: 28 }}>
                      {idx === 0 && <label className="block text-xs text-muted-foreground mb-1">&nbsp;</label>}
                      <button
                        onClick={() => removeReqRow(idx)}
                        disabled={reqRows.length <= 1}
                        className="w-full rounded border border-red-200 text-red-500 hover:bg-red-50 disabled:opacity-30 disabled:cursor-not-allowed transition-colors text-xs py-1.5"
                        title="删除此行"
                      >
                        <svg className="w-3.5 h-3.5 mx-auto" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                          <path strokeLinecap="round" strokeLinejoin="round" d="M5 12h14" />
                        </svg>
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Total */}
            <div className="text-xs text-right text-muted-foreground mb-2">
              合计: <span className="font-bold text-amber-700">
                ¥{reqRows.reduce((sum, row) => {
                  const m = materials.find((x) => x.id === row.materialId);
                  return sum + (m ? m.unitPrice * (parseFloat(row.qty) || 0) : 0);
                }, 0).toFixed(2)}
              </span>
            </div>

            <div className="flex items-end gap-2">
              <div className="flex-1">
                <input
                  value={reqRemark}
                  onChange={(e) => setReqRemark(e.target.value)}
                  placeholder="备注（可选）"
                  className="w-full rounded-md border border-border bg-background px-2 py-1.5 text-xs focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
                />
              </div>
              <button
                onClick={() => handleMaterialRequest(ticket.id)}
                disabled={acting === ticket.id}
                className="inline-flex items-center gap-1 rounded-md bg-amber-500 text-white px-4 py-1.5 text-sm font-medium hover:bg-amber-600 disabled:opacity-50 transition-colors shrink-0"
              >
                确认领用
              </button>
            </div>
          </div>
        )}
      </div>
    );
  }

  function renderActions(ticket: Ticket) {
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
              接单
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

    if (ticket.status === "waiting_feedback" || ticket.status === "completed") {
      return (
        <>
          <div className="flex justify-end mb-3">
            {ticket.status === "waiting_feedback" ? (
              <button
                onClick={() => handleAction(ticket.id, "completed")}
                disabled={acting === ticket.id}
                className="inline-flex items-center gap-1 rounded-md bg-green-500 text-white px-4 py-1.5 text-sm font-medium hover:bg-green-600 disabled:opacity-50 transition-colors"
              >
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="m4.5 12.75 6 6 9-13.5" />
                </svg>
                确认完成
              </button>
            ) : (
              <span className="text-sm text-green-600 font-medium">已完成</span>
            )}
          </div>
          {renderPhotoSection(ticket)}
        </>
      );
    }

    return null;
  }

  function renderTicketList(list: Ticket[], emptyText: string) {
    if (list.length === 0) {
      return (
        <div className="rounded-lg border border-dashed border-border p-8 text-center text-muted-foreground">
          {emptyText}
        </div>
      );
    }
    return (
      <div className="space-y-3">
        {list.map((ticket) => (
          <TicketCard key={ticket.id} ticket={ticket} actions={renderActions(ticket)} />
        ))}
      </div>
    );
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
        <>
          {/* ── Tab Bar ── */}
          <div className="flex border-b border-border mb-6">
            {TABS.map((tab) => {
              const count = tabCounts[tab.key];
              const isActive = activeTab === tab.key;
              return (
                <button
                  key={tab.key}
                  onClick={() => setActiveTab(tab.key)}
                  className={`relative px-6 py-2.5 text-sm font-medium transition-colors ${
                    isActive
                      ? "text-primary border-b-2 border-primary"
                      : "text-muted-foreground hover:text-foreground border-b-2 border-transparent"
                  }`}
                >
                  {tab.label}
                  {count > 0 && (
                    <span className={`ml-1.5 inline-flex items-center justify-center min-w-[20px] h-5 rounded-full text-xs ${
                      isActive ? "bg-primary/10 text-primary" : "bg-muted text-muted-foreground"
                    }`}>
                      {count}
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          {/* ── Tab Content ── */}

          {/* 待处理 */}
          {activeTab === "pending" && (
            <div>
              <div className="flex items-center gap-2 mb-3 px-3 py-2 rounded-md border text-blue-700 border-blue-300 bg-blue-50">
                <h3 className="font-semibold text-sm">待处理</h3>
                <span className="text-xs opacity-75">({pendingTickets.length})</span>
              </div>
              {renderTicketList(pendingTickets, "暂无待处理的工单")}
            </div>
          )}

          {/* 进行中 */}
          {activeTab === "doing" && (
            <div>
              {/* 需返修（红色高亮） */}
              {reworkTickets.length > 0 && (
                <div className="mb-4">
                  <div className="flex items-center gap-2 mb-3 px-3 py-2 rounded-md border text-red-700 border-red-300 bg-red-50">
                    <h3 className="font-semibold text-sm">需返修</h3>
                    <span className="text-xs opacity-75">({reworkTickets.length})</span>
                  </div>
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

              <div className="flex items-center gap-2 mb-3 px-3 py-2 rounded-md border text-yellow-700 border-yellow-300 bg-yellow-50">
                <h3 className="font-semibold text-sm">进行中</h3>
                <span className="text-xs opacity-75">({doingTickets.length})</span>
              </div>
              {renderTicketList(doingTickets, "暂无进行中的工单")}
            </div>
          )}

          {/* 已完成 */}
          {activeTab === "completed" && (
            <div>
              <div className="flex items-center gap-2 mb-3 px-3 py-2 rounded-md border text-green-700 border-green-300 bg-green-50">
                <h3 className="font-semibold text-sm">已完成</h3>
                <span className="text-xs opacity-75">({completedTickets.length})</span>
              </div>
              {completedTickets.length === 0 ? (
                <div className="rounded-lg border border-dashed border-border p-8 text-center text-muted-foreground">
                  暂无已完成的工单
                </div>
              ) : (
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
              )}
            </div>
          )}
        </>
      )}
        {/* Hidden file input for photo upload — triggered by triggerPhotoUpload() */}
        <input
          ref={photoInputRef}
          type="file"
          accept="image/*"
          className="hidden"
          onChange={(e) => {
            const pending = photoPendingRef.current;
            const file = e.target.files?.[0];
            if (pending && file) {
              handlePhotoUpload(pending.ticketId, pending.slot, file);
            }
            // Reset so selecting the same file again can fire onChange
            if (photoInputRef.current) photoInputRef.current.value = "";
          }}
        />
    </div>
  );
}
