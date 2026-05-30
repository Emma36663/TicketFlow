"use client";

import type { AssetType, AssetStatus } from "@/lib/types";
import { ASSET_TYPE_LABELS, ASSET_STATUS_LABELS } from "@/lib/asset-constants";

interface AssetFormProps {
  onSubmit: (data: {
    name: string;
    type: AssetType;
    location: string;
    status: AssetStatus;
    nextMaintenanceDate: string;
  }) => void;
  error?: string;
}

export function AssetForm({ onSubmit, error }: AssetFormProps) {
  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const formData = new FormData(form);
    onSubmit({
      name: formData.get("name") as string,
      type: (formData.get("type") as AssetType) || "elevator",
      location: formData.get("location") as string,
      status: (formData.get("status") as AssetStatus) || "normal",
      nextMaintenanceDate: (formData.get("nextMaintenanceDate") as string) || "",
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
      <div className="flex items-end gap-4">
        <div className="flex-1">
          <label className="block text-sm font-medium mb-1">资产名称 *</label>
          <input
            name="name"
            required
            placeholder="例如：A栋1号电梯"
            className="w-full rounded-md border border-border bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
          />
        </div>
        <div className="flex-1">
          <label className="block text-sm font-medium mb-1">资产类型 *</label>
          <select
            name="type"
            defaultValue="elevator"
            className="w-full rounded-md border border-border bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
          >
            {Object.entries(ASSET_TYPE_LABELS).map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
        </div>
        <div className="flex-1">
          <label className="block text-sm font-medium mb-1">位置 *</label>
          <input
            name="location"
            required
            placeholder="例如：A栋"
            className="w-full rounded-md border border-border bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
          />
        </div>
      </div>
      <div className="flex items-end gap-4">
        <div>
          <label className="block text-sm font-medium mb-1">状态</label>
          <select
            name="status"
            defaultValue="normal"
            className="rounded-md border border-border bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
          >
            {Object.entries(ASSET_STATUS_LABELS).map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="block text-sm font-medium mb-1">下次维护日期</label>
          <input
            name="nextMaintenanceDate"
            type="date"
            className="rounded-md border border-border bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
          />
        </div>
        <div className="ml-auto">
          <button
            type="submit"
            className="inline-flex items-center gap-1 rounded-md bg-primary text-primary-foreground px-4 py-2 text-sm font-medium hover:bg-primary/90 transition-colors"
          >
            <svg
              className="w-4 h-4"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth={2}
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M12 4.5v15m7.5-7.5h-15"
              />
            </svg>
            添加资产
          </button>
        </div>
      </div>
    </form>
  );
}
