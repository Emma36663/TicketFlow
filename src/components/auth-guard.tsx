"use client";

import { type ReactNode } from "react";
import { useRequireAuth } from "@/components/session-provider";
import type { UserRole } from "@/lib/types";

interface AuthGuardProps {
  /** 需要的角色，不传则只要求登录即可 */
  role?: UserRole;
  /** 加载中显示的内容 */
  loadingFallback?: ReactNode;
  /** 未授权时显示的内容（可选，默认自动跳转） */
  unauthorizedFallback?: ReactNode;
  children: ReactNode | ((user: { id: string; username: string; role: UserRole; displayName: string }) => ReactNode);
}

/**
 * 登录守卫组件 — 其他模块开发者只需包一层即可保护页面
 *
 * @example
 * // 只要求登录
 * <AuthGuard>
 *   <YourContent />
 * </AuthGuard>
 *
 * @example
 * // 要求特定角色
 * <AuthGuard role="technician">
 *   <TechnicianWorkbench />
 * </AuthGuard>
 *
 * @example
 * // 使用 user 信息
 * <AuthGuard role="property_manager">
 *   {(user) => <Dashboard name={user.displayName} />}
 * </AuthGuard>
 */
export function AuthGuard({
  role,
  loadingFallback,
  unauthorizedFallback,
  children,
}: AuthGuardProps) {
  const { user, loading } = useRequireAuth(role);

  if (loading || !user) {
    return (
      <>
        {loadingFallback ?? (
          <div className="flex items-center justify-center min-h-[60vh] text-muted-foreground">
            加载中...
          </div>
        )}
      </>
    );
  }

  // If role is required and user's role doesn't match, useRequireAuth will redirect
  // This fallback only shows if unauthorizedFallback is provided
  if (role && user.role !== role) {
    return <>{unauthorizedFallback ?? null}</>;
  }

  return <>{typeof children === "function" ? children(user) : children}</>;
}
