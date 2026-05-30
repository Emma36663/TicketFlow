"use client";

import { useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";

const ROLES = [
  { value: "resident", label: "住户" },
  { value: "property_manager", label: "物业管理员" },
  { value: "dispatcher", label: "调度员" },
  { value: "technician", label: "维修人员" },
  { value: "finance_staff", label: "财务" },
];

const ROLE_ROUTES: Record<string, string> = {
  resident: "/resident",
  property_manager: "/property-manager",
  dispatcher: "/dispatcher",
  technician: "/technician",
  finance_staff: "/finance",
};

export default function LoginPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const justRegistered = searchParams.get("registered") === "1";
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);

    const res = await fetch("/api/auth", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ username, password, role }),
    });

    if (!res.ok) {
      const data = await res.json();
      setError(data.error || "登录失败");
      setLoading(false);
      return;
    }

    const user = await res.json();
    setLoading(false);

    router.push(ROLE_ROUTES[user.role] || "/");
    router.refresh();
  }

  return (
    <div className="min-h-[80vh] flex items-center justify-center px-4">
      <div className="w-full max-w-sm">
        {/* 系统名称 */}
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold mb-2">智慧物业管理平台</h1>
          <p className="text-muted-foreground">请登录以进入工作台</p>
        </div>

        <form onSubmit={handleSubmit} className="rounded-lg border border-border bg-card p-6 space-y-4">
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

          {/* 用户名 */}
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

          {/* 密码 */}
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

          {/* 角色下拉框 */}
          <div>
            <label className="block text-sm font-medium mb-1">角色</label>
            <select
              value={role}
              onChange={(e) => setRole(e.target.value)}
              required
              className="w-full rounded-md border border-border bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
            >
              <option value="" disabled>请选择角色</option>
              {ROLES.map((r) => (
                <option key={r.value} value={r.value}>
                  {r.label}
                </option>
              ))}
            </select>
          </div>

          {/* 登录按钮 */}
          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-md bg-primary text-primary-foreground px-4 py-2 text-sm font-medium hover:bg-primary/90 disabled:opacity-50 transition-colors"
          >
            {loading ? "登录中..." : "登录"}
          </button>
        </form>

        {/* 跳转注册 */}
        <p className="mt-4 text-center text-sm text-muted-foreground">
          还没有账号？
          <Link href="/register" className="text-primary hover:underline ml-1">
            去注册
          </Link>
        </p>

        {/* 测试账号提示 */}
        <div className="mt-6 rounded-lg border border-border bg-muted/50 p-4 text-xs text-muted-foreground">
          <p className="font-medium text-foreground mb-2">测试账号（密码均为 123456）</p>
          <div className="space-y-1">
            {ROLES.map((r) => (
              <p key={r.value}>{r.label}: {getTestUsername(r.value)} / 123456</p>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

function getTestUsername(role: string): string {
  const map: Record<string, string> = {
    resident: "zhangsan",
    property_manager: "lisi",
    dispatcher: "wangwu",
    technician: "zhaoliu",
    finance_staff: "qianqi",
  };
  return map[role] || "";
}
