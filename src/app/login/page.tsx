"use client";

import { useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { useSession } from "@/components/session-provider";
import { ROLE_ROUTES, TEST_USERNAMES, ROLES_OPTIONS } from "@/lib/role-config";
import type { UserRole } from "@/lib/types";

export default function LoginPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { setUser } = useSession();
  const justRegistered = searchParams.get("registered") === "1";
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);

    const res = await fetch("/api/auth", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ username, password }),
    });

    if (!res.ok) {
      const data = await res.json();
      setError(data.error || "登录失败");
      setLoading(false);
      return;
    }

    const user = await res.json();
    setLoading(false);

    setUser(user);
    router.push(ROLE_ROUTES[user.role as UserRole] || "/");
    router.refresh();
  }

  return (
    <div className="min-h-[80vh] flex items-center justify-center px-4">
      <div className="w-full max-w-sm">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold mb-2">智慧物业管理平台</h1>
          <p className="text-muted-foreground">请登录以进入工作台</p>
        </div>

        <form
          onSubmit={handleSubmit}
          className="rounded-lg border border-border bg-card p-6 space-y-4"
        >
          {justRegistered && !error && (
            <div className="rounded-md bg-green-50 border border-green-200 p-3 text-sm text-green-700">
              注册成功！请登录
            </div>
          )}
          {error && (
            <div className="rounded-md bg-red-50 border border-red-200 p-3 text-sm text-red-700">
              {error}
            </div>
          )}

          <div>
            <label className="block text-sm font-medium mb-1">用户名</label>
            <input
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              required
              placeholder="请输入用户名"
              className="w-full rounded-md border border-border bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">密码</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              placeholder="请输入密码"
              className="w-full rounded-md border border-border bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-md bg-primary text-primary-foreground px-4 py-2 text-sm font-medium hover:bg-primary/90 disabled:opacity-50 transition-colors"
          >
            {loading ? "登录中..." : "登录"}
          </button>
        </form>

        {/* 钉钉登录 */}
        <div className="mt-4">
          <div className="relative mb-3">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-border" />
            </div>
            <div className="relative flex justify-center text-xs">
              <span className="bg-background px-2 text-muted-foreground">
                其他登录方式
              </span>
            </div>
          </div>
          <a
            href="/api/auth/dingtalk?devCode=demo001"
            className="flex items-center justify-center gap-2 rounded-md border border-[#1677FF]/30 bg-[#1677FF] px-4 py-2.5 text-sm font-medium text-white hover:bg-[#1677FF]/90 transition-colors"
          >
            <svg className="w-4 h-4" viewBox="0 0 24 24" fill="currentColor">
              <path d="M12 2C6.477 2 2 6.477 2 12s4.477 10 10 10 10-4.477 10-10S17.523 2 12 2zm4.49 7.12l-4.49 4.49-4.49-4.49 1.06-1.06 3.43 3.43 3.43-3.43 1.06 1.06z"/>
            </svg>
            钉钉登录
          </a>
          <p className="mt-1 text-center text-[11px] text-muted-foreground">
            开发模式 · demo001（张三）/ demo002（李四）
          </p>
        </div>

        <p className="mt-4 text-center text-sm text-muted-foreground">
          还没有账号？
          <Link href="/register" className="text-primary hover:underline ml-1">
            去注册
          </Link>
        </p>

        <div className="mt-6 rounded-lg border border-border bg-muted/50 p-4 text-xs text-muted-foreground">
          <p className="font-medium text-foreground mb-2">
            测试账号（密码均为 123456）
          </p>
          <div className="space-y-1">
            {ROLES_OPTIONS.map((r) => (
              <p key={r.value}>
                {r.label}: {TEST_USERNAMES[r.value as UserRole]} / 123456
              </p>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
