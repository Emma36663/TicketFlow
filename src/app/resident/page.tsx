"use client";

import { useState } from "react";
import Link from "next/link";
import type { TicketPriority } from "@/lib/types";
import { useRequireAuth } from "@/components/session-provider";
import { useToast } from "@/components/toast";
import { TicketForm } from "@/components/ticket-form";
import { PROBLEM_TYPE_LABELS } from "@/lib/constants";

export default function ResidentPage() {
  const { user, loading } = useRequireAuth("resident");
  const toast = useToast();
  const [formError, setFormError] = useState("");

  async function handleSubmit(data: {
    title: string;
    description: string;
    priority: TicketPriority;
    dueDate: string;
    room?: string;
    phone?: string;
    problemType?: string;
  }) {
    // Auto-generate title for resident: "问题类型 - 房号"
    const finalTitle = data.problemType
      ? `${PROBLEM_TYPE_LABELS[data.problemType] || "报修"} - ${data.room || ""}`
      : data.title;
    setFormError("");
    const res = await fetch("/api/tickets", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...data, title: finalTitle }),
    });
    if (!res.ok) {
      const body = await res.json();
      setFormError(body.error || "提交失败");
      toast.error(body.error || "提交失败");
      return;
    }
    toast.success("工单已提交，等待调度员分配");
  }

  if (loading || !user) {
    return <div className="flex items-center justify-center min-h-[60vh] text-muted-foreground">加载中...</div>;
  }

  return (
    <div className="mx-auto max-w-3xl px-4 py-8">
      <div className="mb-6">
        <h1 className="text-2xl font-bold">住户服务台</h1>
        <p className="text-sm text-muted-foreground mt-1">
          当前身份: {user.displayName}{user.room ? ` (${user.room})` : ""} — 提交报修请求，跟踪处理进度
        </p>
      </div>

      <div className="mb-8">
        <h2 className="text-lg font-semibold mb-3">提交报修</h2>
        <TicketForm
          onSubmit={handleSubmit}
          error={formError}
          submitLabel="提交报修"
        >
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-sm font-medium mb-1">房号 *</label>
              <input
                name="room"
                required
                defaultValue={user.room || undefined}
                placeholder="如 A-301"
                className="w-full rounded-md border border-border bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">联系电话 *</label>
              <input
                name="phone"
                required
                defaultValue={user.phone || undefined}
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
        </TicketForm>
      </div>

      <div className="flex items-center justify-between rounded-lg border border-border bg-card p-6">
        <div>
          <h2 className="text-lg font-semibold">我的工单</h2>
          <p className="text-sm text-muted-foreground mt-1">查看您提交的所有报修工单及处理进度</p>
        </div>
        <Link
          href="/resident/my-tickets"
          className="inline-flex items-center gap-1 rounded-md bg-primary text-primary-foreground px-4 py-2 text-sm font-medium hover:bg-primary/90 transition-colors"
        >
          查看全部
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M13.5 4.5 21 12m0 0-7.5 7.5M21 12H3" />
          </svg>
        </Link>
      </div>
    </div>
  );
}
