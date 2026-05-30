"use client";

import { useEffect, useState, type ReactNode } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { SessionProvider, useSession } from "@/components/session-provider";

function AppShell({ children }: { children: ReactNode }) {
  const { user, loading, logout } = useSession();
  const pathname = usePathname();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted || loading) {
    return <div className="flex items-center justify-center min-h-[80vh] text-muted-foreground">加载中...</div>;
  }

  const ROLE_LABELS: Record<string, string> = {
    resident: "住户",
    property_manager: "物业管理员",
    dispatcher: "调度员",
    technician: "维修人员",
    finance_staff: "财务",
  };

  if (!user) {
    return <>{children}</>;
  }

  const navItems: Record<string, string> = {
    resident: "/resident",
    property_manager: "/property-manager",
    dispatcher: "/dispatcher",
    technician: "/technician",
    finance_staff: "/finance",
    feedback: "/feedback",
  };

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
          href={navItems[user.role]}
          className={`transition-colors ${
            pathname === navItems[user.role]
              ? "text-foreground font-medium"
              : "text-muted-foreground hover:text-foreground"
          }`}
        >
          {ROLE_LABELS[user.role]}
        </Link>
        {user.role === "resident" && (
          <Link
            href="/feedback"
            className={`transition-colors ${
              pathname === "/feedback"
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
      <AppShell>{children}</AppShell>
    </SessionProvider>
  );
}
