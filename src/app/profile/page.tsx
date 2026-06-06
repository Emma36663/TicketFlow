"use client";

import { AuthGuard } from "@/components/auth-guard";
import { UserProfile } from "@/components/user-profile";
import { ROLE_ROUTES } from "@/lib/role-config";
import type { UserRole } from "@/lib/types";

/**
 * 个人信息页 — 所有角色通用
 * 登录后即可访问，不限制特定角色
 */
export default function ProfilePage() {
  return (
    <AuthGuard>
      {(user) => (
        <UserProfile
          returnUrl={ROLE_ROUTES[user.role as UserRole] || "/"}
        />
      )}
    </AuthGuard>
  );
}
