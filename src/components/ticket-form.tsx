"use client";

import type { TicketPriority, ProblemType } from "@/lib/types";

export interface TicketFormData {
  title: string;
  description: string;
  priority: TicketPriority;
  dueDate: string;
  room?: string;
  phone?: string;
  problemType?: ProblemType;
  address?: string;
}

interface TicketFormProps {
  onSubmit: (data: TicketFormData) => void;
  error?: string;
  children?: React.ReactNode;
  submitLabel?: string;
  defaultRoom?: string;
  defaultPhone?: string;
  showPriority?: boolean;
  showDueDate?: boolean;
  showTitle?: boolean;
}

export function TicketForm({
  onSubmit,
  error,
  children,
  submitLabel = "提交 Ticket",
  defaultRoom = "",
  defaultPhone = "",
  showPriority = true,
  showDueDate = true,
  showTitle = true,
}: TicketFormProps) {
  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const formData = new FormData(form);
    onSubmit({
      title: formData.get("title") as string,
      description: formData.get("description") as string,
      priority: (formData.get("priority") as TicketPriority) || "medium",
      dueDate: (formData.get("dueDate") as string) || "",
      room: (formData.get("room") as string) || defaultRoom || undefined,
      phone: (formData.get("phone") as string) || defaultPhone || undefined,
      problemType: (formData.get("problemType") as ProblemType) || undefined,
      address: (formData.get("address") as string) || undefined,
    });
    form.reset();
  }

  return (
    <form onSubmit={handleSubmit} className="rounded-lg border border-border bg-card p-4 space-y-3">
      {error && (
        <div className="rounded-md bg-red-50 border border-red-200 p-3 text-sm text-red-700">{error}</div>
      )}
      {showTitle && (
        <div>
          <label className="block text-sm font-medium mb-1">标题 *</label>
          <input
            name="title"
            required
            placeholder="描述你要提交的事项"
            className="w-full rounded-md border border-border bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
          />
        </div>
      )}
      <div>
        <label className="block text-sm font-medium mb-1">描述</label>
        <textarea
          name="description"
          rows={2}
          placeholder="补充详情（可选）"
          className="w-full rounded-md border border-border bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary resize-none"
        />
      </div>
      {children}
      <div className="flex items-end gap-4">
        {showPriority && (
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
        )}
        {showDueDate && (
          <div>
            <label className="block text-sm font-medium mb-1">到期日期</label>
            <input
              name="dueDate"
              type="date"
              className="rounded-md border border-border bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
            />
          </div>
        )}
        <div className={showPriority || showDueDate ? "ml-auto" : ""}>
          <button
            type="submit"
            className="inline-flex items-center gap-1 rounded-md bg-primary text-primary-foreground px-4 py-2 text-sm font-medium hover:bg-primary/90 transition-colors"
          >
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
            </svg>
            {submitLabel}
          </button>
        </div>
      </div>
    </form>
  );
}
