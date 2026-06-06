"use client";

import type { MaterialCategory } from "@/lib/types";
import {
  MATERIAL_CATEGORY_LABELS,
  MATERIAL_UNIT_OPTIONS,
} from "@/lib/material-constants";

interface MaterialFormProps {
  onSubmit: (data: {
    name: string;
    category: MaterialCategory;
    unit: string;
    quantity: number;
    unitPrice: number;
    minStock: number;
    location: string;
  }) => void;
  error?: string;
}

export function MaterialForm({ onSubmit, error }: MaterialFormProps) {
  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const formData = new FormData(form);
    onSubmit({
      name: formData.get("name") as string,
      category: (formData.get("category") as MaterialCategory) || "other",
      unit: formData.get("unit") as string,
      quantity: Number(formData.get("quantity")) || 0,
      unitPrice: Number(formData.get("unitPrice")) || 0,
      minStock: Number(formData.get("minStock")) || 0,
      location: formData.get("location") as string,
    });
    form.reset();
  }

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
          <label className="block text-sm font-medium mb-1">材料名称 *</label>
          <input
            name="name"
            required
            placeholder="例如：PPR水管 25mm"
            className="w-full rounded-md border border-border bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
          />
        </div>
        <div className="flex-1">
          <label className="block text-sm font-medium mb-1">分类 *</label>
          <select
            name="category"
            defaultValue="other"
            className="w-full rounded-md border border-border bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
          >
            {Object.entries(MATERIAL_CATEGORY_LABELS).map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
        </div>
        <div style={{ width: 100 }}>
          <label className="block text-sm font-medium mb-1">单位 *</label>
          <select
            name="unit"
            defaultValue="个"
            className="w-full rounded-md border border-border bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
          >
            {MATERIAL_UNIT_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        </div>
      </div>
      <div className="flex items-end gap-3">
        <div style={{ width: 120 }}>
          <label className="block text-sm font-medium mb-1">初始数量</label>
          <input
            name="quantity"
            type="number"
            min="0"
            defaultValue="0"
            className="w-full rounded-md border border-border bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
          />
        </div>
        <div style={{ width: 120 }}>
          <label className="block text-sm font-medium mb-1">单价 (¥)</label>
          <input
            name="unitPrice"
            type="number"
            min="0"
            step="0.01"
            defaultValue="0"
            className="w-full rounded-md border border-border bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
          />
        </div>
        <div style={{ width: 120 }}>
          <label className="block text-sm font-medium mb-1">最低库存</label>
          <input
            name="minStock"
            type="number"
            min="0"
            defaultValue="0"
            className="w-full rounded-md border border-border bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
          />
        </div>
        <div className="flex-1">
          <label className="block text-sm font-medium mb-1">库位</label>
          <input
            name="location"
            placeholder="例如：A-01"
            className="w-full rounded-md border border-border bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
          />
        </div>
        <div>
          <button
            type="submit"
            className="inline-flex items-center gap-1 rounded-md bg-primary text-primary-foreground px-4 py-2 text-sm font-medium hover:bg-primary/90 transition-colors whitespace-nowrap"
          >
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
            </svg>
            添加材料
          </button>
        </div>
      </div>
    </form>
  );
}
