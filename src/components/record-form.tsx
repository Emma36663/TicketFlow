"use client";

import { useState, useEffect } from "react";
import type { Material, Ticket } from "@/lib/types";
import { RECORD_TYPE_LABELS } from "@/lib/material-constants";

interface RecordFormProps {
  materials: Material[];
  type: "inbound" | "outbound";
  onSubmit: (data: {
    materialId: string;
    type: "inbound" | "outbound";
    quantity: number;
    ticketId?: string;
    remark: string;
  }) => void;
  error?: string;
}

export function RecordForm({ materials, type, onSubmit, error }: RecordFormProps) {
  const [selectedMaterial, setSelectedMaterial] = useState<Material | null>(null);
  const [tickets, setTickets] = useState<Ticket[]>([]);

  useEffect(() => {
    if (materials.length > 0) {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- sync default selection
      setSelectedMaterial(materials[0]);
    }
  }, [materials]);

  // For outbound, load ticket list for linking
  useEffect(() => {
    if (type === "outbound") {
      fetch("/api/tickets")
        .then((res) => res.json())
        .then((data: Ticket[]) =>
          setTickets(
            data.filter(
              (t) =>
                t.status === "doing" ||
                t.status === "dispatched" ||
                t.status === "submitted"
            )
          )
        )
        .catch(() => {});
    }
  }, [type]);

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const formData = new FormData(form);
    onSubmit({
      materialId: formData.get("materialId") as string,
      type,
      quantity: Number(formData.get("quantity")) || 0,
      ticketId: (formData.get("ticketId") as string) || undefined,
      remark: formData.get("remark") as string,
    });
    form.reset();
  }

  const handleMaterialChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const mat = materials.find((m) => m.id === e.target.value);
    setSelectedMaterial(mat || null);
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-lg border border-border bg-card p-4 space-y-3"
    >
      {error && (
        <div className="rounded-md bg-red-50 border border-red-200 p-3 text-sm text-red-700">
          {error}
        </div>
      )}
      <div className="flex items-end gap-3">
        <div className="flex-1">
          <label className="block text-sm font-medium mb-1">选择材料 *</label>
          <select
            name="materialId"
            onChange={handleMaterialChange}
            required
            className="w-full rounded-md border border-border bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
          >
            {materials.map((m) => (
              <option key={m.id} value={m.id}>
                {m.name} (库存: {m.quantity} {m.unit} | ¥{m.unitPrice}/{m.unit})
              </option>
            ))}
          </select>
        </div>
        <div style={{ width: 130 }}>
          <label className="block text-sm font-medium mb-1">数量 *</label>
          <input
            name="quantity"
            type="number"
            min="1"
            defaultValue="1"
            required
            className="w-full rounded-md border border-border bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
          />
        </div>
        <div style={{ width: 100 }}>
          <label className="block text-sm font-medium mb-1">预计金额</label>
          <div className="text-sm text-muted-foreground px-3 py-2">
            ¥{selectedMaterial ? (selectedMaterial.unitPrice * 1).toFixed(2) : "0.00"}
          </div>
        </div>
      </div>

      {type === "outbound" && (
        <div className="flex items-end gap-3">
          <div className="flex-1">
            <label className="block text-sm font-medium mb-1">关联工单 (可选)</label>
            <select
              name="ticketId"
              className="w-full rounded-md border border-border bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
            >
              <option value="">不关联工单</option>
              {tickets.map((t) => (
                <option key={t.id} value={t.id}>
                  [{t.id.slice(-6)}] {t.title} ({t.status})
                </option>
              ))}
            </select>
          </div>
          <div className="flex-1">
            <label className="block text-sm font-medium mb-1">备注</label>
            <input
              name="remark"
              placeholder="出库原因"
              className="w-full rounded-md border border-border bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
            />
          </div>
        </div>
      )}

      {type === "inbound" && (
        <div className="flex items-end gap-3">
          <div className="flex-1">
            <label className="block text-sm font-medium mb-1">备注</label>
            <input
              name="remark"
              placeholder="入库说明"
              className="w-full rounded-md border border-border bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
            />
          </div>
        </div>
      )}

      <div className="flex justify-end">
        <button
          type="submit"
          className="inline-flex items-center gap-1 rounded-md bg-primary text-primary-foreground px-4 py-2 text-sm font-medium hover:bg-primary/90 transition-colors"
        >
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
          </svg>
          {RECORD_TYPE_LABELS[type]}
        </button>
      </div>
    </form>
  );
}
