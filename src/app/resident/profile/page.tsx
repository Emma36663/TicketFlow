"use client";

import { AuthGuard } from "@/components/auth-guard";
import { UserProfile } from "@/components/user-profile";

export default function ResidentProfilePage() {
  return (
    <AuthGuard role="resident">
      <UserProfile returnUrl="/resident" />
    </AuthGuard>
  );
}
