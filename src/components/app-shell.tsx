"use client";

import { useEffect, useState, type ReactNode } from "react";
import Link from "next/link";
import { SessionProvider, useSession } from "@/components/session-provider";

function AppShell({ children }: { children: ReactNode }) {
  const { user, loading, logout } = useSession();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    void Promise.resolve().then(() => setMounted(true));
  }, []);

  if (!mounted || loading) {
    return <div className="flex items-center justify-center min-h-[80vh] text-muted-foreground">加载中...</div>;
  }

  const ROLE_LABELS: Record<string, string> = {
    submitter: "提交者",
    dispatcher: "调度者",
    technician: "技工",
    completer: "完成者",
  };

  const quickEntry = (
    <div className="mb-4">
      <Link href="/technician" className="inline-flex items-center rounded-md border px-3 py-1 text-sm hover:bg-muted">
        技工入口
      </Link>
    </div>
  );

  if (!user) {
    return <>{quickEntry}{children}</>;
  }

  const navItems: Record<string, string> = {
    submitter: "/submitter",
    dispatcher: "/dispatcher",
    technician: "/technician",
    completer: "/completer",
  };

  return (
    <>
      {quickEntry}
      <div id="nav-links" className="flex gap-4 text-sm">
        {Object.entries(navItems).map(([role, href]) => (
          <Link
            key={href}
            href={href}
            className={`transition-colors ${
              user.role === role
                ? "text-foreground font-medium"
                : "text-muted-foreground hover:text-foreground"
            }`}
          >
            {ROLE_LABELS[role]}
          </Link>
        ))}
      </div>
      <div id="nav-user" className="ml-auto flex items-center gap-3 text-sm">
        <span className="text-muted-foreground">
          {user.displayName}
          <span className="ml-1 inline-flex items-center rounded-full bg-muted px-2 py-0.5 text-xs">
            {ROLE_LABELS[user.role]}
          </span>
        </span>
        <button
          onClick={logout}
          className="text-muted-foreground hover:text-foreground transition-colors"
        >
          退出
        </button>
      </div>
      {children}
    </>
  );
}

export default function ClientLayout({ children }: { children: ReactNode }) {
  return (
    <SessionProvider>
      <AppShell>{children}</AppShell>
    </SessionProvider>
  );
}
