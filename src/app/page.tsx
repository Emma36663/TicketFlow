"use client";

import { useSession } from "@/components/session-provider";
import { ROLE_ROUTES } from "@/lib/role-config";
import { useRouter } from "next/navigation";
import { useEffect } from "react";

export default function HomePage() {
  const { user, loading } = useSession();
  const router = useRouter();

  useEffect(() => {
    if (loading) return;
    if (user) {
      router.replace(ROLE_ROUTES[user.role] || "/");
    } else {
      router.replace("/login");
    }
  }, [user, loading, router]);

  return (
    <div className="flex items-center justify-center min-h-[80vh] text-muted-foreground">
      正在跳转...
    </div>
  );
}
