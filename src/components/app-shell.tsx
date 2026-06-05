"use client";

import { useEffect, useState, type ReactNode } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { SessionProvider, useSession } from "@/components/session-provider";
import { ToastProvider } from "@/components/toast";
import { ROLE_LABELS, ROLE_ROUTES } from "@/lib/role-config";

function AppShell({ children }: { children: ReactNode }) {
  const { user, loading, logout } = useSession();
  const pathname = usePathname();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- sync client mount flag
    setMounted(true);
  }, []);

  if (!mounted || loading) {
    return <div className="flex items-center justify-center min-h-[80vh] text-muted-foreground">加载中...</div>;
  }

  if (!user) {
    return <>{children}</>;
  }

  return (
    <>
      <div id="nav-links" className="flex gap-4 text-sm">
        <Link
          href="/ticket-center"
          className={`transition-colors ${
            pathname === "/ticket-center"
              ? "text-foreground font-medium"
              : "text-muted-foreground hover:text-foreground"
          }`}
        >
          工单中心
        </Link>
        <Link
          href={ROLE_ROUTES[user.role]}
          className={`transition-colors ${
            pathname === ROLE_ROUTES[user.role]
              ? "text-foreground font-medium"
              : "text-muted-foreground hover:text-foreground"
          }`}
        >
          {ROLE_LABELS[user.role]}
        </Link>
        {user.role === "resident" && (
          <Link
            href="/feedback-center"
            className={`transition-colors ${
              pathname === "/feedback-center"
                ? "text-foreground font-medium"
                : "text-muted-foreground hover:text-foreground"
            }`}
          >
            反馈中心
          </Link>
        )}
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
      <ToastProvider>
        <AppShell>{children}</AppShell>
      </ToastProvider>
    </SessionProvider>
  );
}
