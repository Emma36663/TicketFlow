"use client";

import { useState } from "react";
import { useSession } from "@/components/session-provider";
import { useToast } from "@/components/toast";
import { BUILDING_LABELS } from "@/lib/ticket-constants";

interface UserProfileProps {
  /** Return URL after save/cancel */
  returnUrl: string;
}

export function UserProfile({ returnUrl }: UserProfileProps) {
  const { user, setUser } = useSession();
  const toast = useToast();
  const [saving, setSaving] = useState(false);

  if (!user) {
    return (
      <div className="flex items-center justify-center min-h-[60vh] text-muted-foreground">
        加载中...
      </div>
    );
  }

  const isResident = user.role === "resident";

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setSaving(true);

    const form = e.currentTarget;
    const formData = new FormData(form);

    const res = await fetch("/api/auth/me", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        displayName: formData.get("displayName") as string,
        phone: formData.get("phone") as string,
        room: isResident ? (formData.get("room") as string) : undefined,
        address: isResident ? (formData.get("address") as string) : undefined,
      }),
    });

    if (!res.ok) {
      toast.error("保存失败");
      setSaving(false);
      return;
    }

    const updatedUser = await res.json();
    setUser(updatedUser);
    toast.success("个人信息已更新");
    setSaving(false);
  }

  return (
    <div className="mx-auto max-w-2xl px-4 py-8">
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">个人信息</h1>
          <p className="text-sm text-muted-foreground mt-1">
            修改您的个人资料
          </p>
        </div>
        <a
          href={returnUrl}
          className="inline-flex items-center gap-1 rounded-md border border-border bg-card px-3 py-2 text-sm hover:bg-muted transition-colors"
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
              d="M10.5 19.5 3 12m0 0 7.5-7.5M3 12h18"
            />
          </svg>
          返回
        </a>
      </div>

      <form
        onSubmit={handleSubmit}
        className="rounded-lg border border-border bg-card p-6 space-y-4"
      >
        {/* 用户名（不可修改） */}
        <div>
          <label className="block text-sm font-medium mb-1">
            用户名（不可修改）
          </label>
          <input
            value={user.username}
            disabled
            className="w-full rounded-md border border-border bg-muted px-3 py-2 text-sm text-muted-foreground"
          />
        </div>

        {/* 身份（不可修改） */}
        <div>
          <label className="block text-sm font-medium mb-1">
            身份（不可修改）
          </label>
          <input
            value={user.role}
            disabled
            className="w-full rounded-md border border-border bg-muted px-3 py-2 text-sm text-muted-foreground"
          />
        </div>

        {/* 显示名称 */}
        <div>
          <label className="block text-sm font-medium mb-1">显示名称</label>
          <input
            name="displayName"
            required
            defaultValue={user.displayName}
            className="w-full rounded-md border border-border bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
          />
        </div>

        {/* 联系电话 */}
        <div>
          <label className="block text-sm font-medium mb-1">联系电话</label>
          <input
            name="phone"
            required
            defaultValue={user.phone || ""}
            placeholder="手机号码"
            className="w-full rounded-md border border-border bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
          />
        </div>

        {/* 住户专属字段 */}
        {isResident && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-sm font-medium mb-1">楼栋</label>
              <select
                name="address"
                defaultValue={user.address || "building-1"}
                className="w-full rounded-md border border-border bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
              >
                {Object.entries(BUILDING_LABELS).map(([value, label]) => (
                  <option key={value} value={value}>
                    {label}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">房号</label>
              <input
                name="room"
                defaultValue={user.room || ""}
                placeholder="如 A-301"
                className="w-full rounded-md border border-border bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
              />
            </div>
          </div>
        )}

        {/* 按钮 */}
        <div className="flex justify-end gap-3 pt-2">
          <a
            href={returnUrl}
            className="rounded-md border border-border px-4 py-2 text-sm hover:bg-muted transition-colors"
          >
            取消
          </a>
          <button
            type="submit"
            disabled={saving}
            className="rounded-md bg-primary text-primary-foreground px-6 py-2 text-sm font-medium hover:bg-primary/90 disabled:opacity-50 transition-colors"
          >
            {saving ? "保存中..." : "保存修改"}
          </button>
        </div>
      </form>
    </div>
  );
}
