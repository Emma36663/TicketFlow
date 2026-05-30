"use client";

import { useSession } from "@/components/session-provider";
import { useRouter } from "next/navigation";
import { useEffect } from "react";

export default function HomePage() {
  const { user, loading } = useSession();
  const router = useRouter();

  useEffect(() => {
    if (loading) return;
    if (user) {
      const routes: Record<string, string> = {
        resident: "/resident",
        property_manager: "/property-manager",
        dispatcher: "/dispatcher",
        technician: "/technician",
        finance_staff: "/finance",
      };
      router.replace(routes[user.role] || "/");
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
