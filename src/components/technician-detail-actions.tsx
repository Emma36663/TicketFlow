"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import type { Ticket } from "@/lib/types";

interface Props {
  ticket: Ticket;
}

export default function TechnicianDetailActions({ ticket }: Props) {
  const [materialCost, setMaterialCost] = useState(String(ticket.materialCost ?? 0));
  const [laborCost, setLaborCost] = useState(String(ticket.laborCost ?? 0));
  const [noteText, setNoteText] = useState("");
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  function validateCosts(): { valid: boolean; message?: string } {
    const m = Number(materialCost);
    const l = Number(laborCost);
    if (Number.isNaN(m) || m < 0) return { valid: false, message: "材料费用请输入非负数字" };
    if (Number.isNaN(l) || l < 0) return { valid: false, message: "人工费用请输入非负数字" };
    return { valid: true };
  }

  async function saveCosts() {
    const v = validateCosts();
    if (!v.valid) {
      alert(v.message);
      return;
    }

    setLoading(true);
    try {
      const res = await fetch(`/api/tickets/${ticket.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          materialCost: Number(materialCost) || 0,
          laborCost: Number(laborCost) || 0,
        }),
      });
      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        alert(err.error || "保存失败");
      } else {
        router.refresh();
      }
    } catch (e) {
      alert("网络错误");
    } finally {
      setLoading(false);
    }
  }

  async function addNote() {
    if (!noteText.trim()) {
      alert("请输入记录内容");
      return;
    }
    setLoading(true);
    try {
      const note = { author: "技工", text: noteText.trim(), createdAt: new Date().toISOString() };
      const res = await fetch(`/api/tickets/${ticket.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ notes: [...(ticket.notes || []), note] }),
      });
      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        alert(err.error || "添加记录失败");
      } else {
        setNoteText("");
        router.refresh();
      }
    } catch (e) {
      alert("网络错误");
    } finally {
      setLoading(false);
    }
  }

  async function finish() {
    setLoading(true);
    try {
      const res = await fetch(`/api/tickets/${ticket.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: "done" }),
      });
      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        alert(err.error || "操作失败");
      } else {
        router.refresh();
      }
    } catch (e) {
      alert("网络错误");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-col sm:flex-row gap-2">
        <div className="flex gap-2 items-center">
          <label className="text-sm">材料费用</label>
          <input className="input" value={materialCost} onChange={(e) => setMaterialCost(e.target.value)} />
        </div>
        <div className="flex gap-2 items-center">
          <label className="text-sm">人工费用</label>
          <input className="input" value={laborCost} onChange={(e) => setLaborCost(e.target.value)} />
        </div>
        <div className="flex gap-2">
          <button className="btn" disabled={loading} onClick={saveCosts}>
            保存费用
          </button>
          <button className="btn btn-primary" disabled={loading} onClick={finish}>
            标记完成
          </button>
        </div>
      </div>

      <div className="mt-2">
        <label className="block text-sm mb-1">添加记录</label>
        <div className="flex gap-2">
          <input className="input flex-1" value={noteText} onChange={(e) => setNoteText(e.target.value)} placeholder="填写维修记录或备注" />
          <button className="btn" disabled={loading} onClick={addNote}>添加记录</button>
        </div>
      </div>
    </div>
  );
}
