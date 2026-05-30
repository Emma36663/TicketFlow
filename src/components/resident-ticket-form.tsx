"use client";

import type { TicketPriority, ProblemType } from "@/lib/types";
import { PROBLEM_TYPE_LABELS } from "@/lib/constants";

interface ResidentTicketFormProps {
  onSubmit: (data: {
    title: string;
    description: string;
    priority: TicketPriority;
    dueDate: string;
    room: string;
    phone: string;
    problemType: ProblemType;
  }) => void;
  error?: string;
  defaultRoom?: string;
  defaultPhone?: string;
}

export function ResidentTicketForm({ onSubmit, error, defaultRoom = "", defaultPhone = "" }: ResidentTicketFormProps) {
  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const formData = new FormData(form);
    const problemType = (formData.get("problemType") as ProblemType) || "other";
    const room = (formData.get("room") as string) || defaultRoom;
    onSubmit({
      title: `${PROBLEM_TYPE_LABELS[problemType] || "报修"} - ${room}`,
      description: formData.get("description") as string,
      priority: (formData.get("priority") as TicketPriority) || "medium",
      dueDate: (formData.get("dueDate") as string) || "",
      room,
      phone: (formData.get("phone") as string) || defaultPhone,
      problemType,
    });
    form.reset();
  }

  return (
    <form onSubmit={handleSubmit} className="rounded-lg border border-border bg-card p-4 space-y-3">
      {error && (
        <div className="rounded-md bg-red-50 border border-red-200 p-3 text-sm text-red-700">{error}</div>
      )}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div>
          <label className="block text-sm font-medium mb-1">房号 *</label>
          <input
            name="room"
            required
            defaultValue={defaultRoom || undefined}
            placeholder="如 A-301"
            className="w-full rounded-md border border-border bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
          />
        </div>
        <div>
          <label className="block text-sm font-medium mb-1">联系电话 *</label>
          <input
            name="phone"
            required
            defaultValue={defaultPhone || undefined}
            placeholder="手机号码"
            className="w-full rounded-md border border-border bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
          />
        </div>
        <div>
          <label className="block text-sm font-medium mb-1">问题类型 *</label>
          <select
            name="problemType"
            required
            defaultValue="other"
            className="w-full rounded-md border border-border bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
          >
            {Object.entries(PROBLEM_TYPE_LABELS).map(([value, label]) => (
              <option key={value} value={value}>{label}</option>
            ))}
          </select>
        </div>
      </div>
      <div>
        <label className="block text-sm font-medium mb-1">问题描述 *</label>
        <textarea
          name="description"
          required
          rows={3}
          placeholder="请详细描述您遇到的问题..."
          className="w-full rounded-md border border-border bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary resize-none"
        />
      </div>
      <div className="flex items-end gap-4">
        <div>
          <label className="block text-sm font-medium mb-1">优先级</label>
          <select
            name="priority"
            defaultValue="medium"
            className="rounded-md border border-border bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
          >
            <option value="low">低</option>
            <option value="medium">中</option>
            <option value="high">高</option>
          </select>
        </div>
        <div>
          <label className="block text-sm font-medium mb-1">期望日期</label>
          <input
            name="dueDate"
            type="date"
            className="rounded-md border border-border bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
          />
        </div>
        <div className="ml-auto">
          <button
            type="submit"
            className="inline-flex items-center gap-1 rounded-md bg-primary text-primary-foreground px-4 py-2 text-sm font-medium hover:bg-primary/90 transition-colors"
          >
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
            </svg>
            提交报修
          </button>
        </div>
      </div>
    </form>
  );
}
