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
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  async function saveCosts() {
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
  );
}
