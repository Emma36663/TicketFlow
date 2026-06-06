"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";

// 我的工单已统一到工单中心 (/ticket-center)
// 此页面仅做自动重定向
export default function MyTicketsPage() {
  const router = useRouter();

  useEffect(() => {
    router.replace("/ticket-center");
  }, [router]);

  return (
    <div className="flex items-center justify-center min-h-[60vh] text-muted-foreground">
      正在跳转到工单中心...
    </div>
  );
}
