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
    setMounted(true);
  }, []);

  if (!mounted || loading) {
    return (
      <div className="flex items-center justify-center min-h-[80vh] text-muted-foreground">
        加载中...
      </div>
    );
  }

  return (
    <>
      <nav className="border-b border-border bg-card sticky top-0 z-10">
        <div className="mx-auto max-w-5xl px-4 h-14 flex items-center gap-6">
          <Link
            href="/"
            className="font-bold text-lg text-primary shrink-0"
          >
            智慧物业
          </Link>

          {user && (
            <>
              <div className="flex gap-4 text-sm">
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
              <div className="ml-auto flex items-center gap-3 text-sm">
                <span className="text-muted-foreground">
                  {user.displayName}
                  <span className="ml-1 inline-flex items-center rounded-full bg-muted px-2 py-0.5 text-xs">
                    {ROLE_LABELS[user.role]}
                  </span>
                </span>
                <Link
                  href="/profile"
                  className={`transition-colors ${
                    pathname === "/profile"
                      ? "text-foreground font-medium"
                      : "text-muted-foreground hover:text-foreground"
                  }`}
                >
                  个人信息
                </Link>
                <button
                  onClick={logout}
                  className="text-muted-foreground hover:text-foreground transition-colors"
                >
                  退出
                </button>
              </div>
            </>
          )}
        </div>
      </nav>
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
