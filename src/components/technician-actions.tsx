"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import type { Ticket } from "@/lib/types";

interface Props {
  ticket: Ticket;
}

export default function TechnicianActions({ ticket }: Props) {
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  async function patchStatus(status: string) {
    setLoading(true);
    try {
      const res = await fetch(`/api/tickets/${ticket.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      });
      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        alert(err.error || "操作失败");
      } else {
        router.refresh();
      }
    } catch {
      alert("网络错误");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex gap-2">
      {ticket.status === "dispatched" && (
        <button className="inline-flex items-center rounded-md bg-blue-500 px-4 py-1.5 text-sm font-medium text-white hover:bg-blue-600 disabled:opacity-50 transition-colors" disabled={loading} onClick={() => patchStatus("doing")}>
          开始修理
        </button>
      )}
      {ticket.status === "doing" && (
        <button className="inline-flex items-center rounded-md bg-green-500 px-4 py-1.5 text-sm font-medium text-white hover:bg-green-600 disabled:opacity-50 transition-colors" disabled={loading} onClick={() => patchStatus("done")}>
          完成修理
        </button>
      )}
    </div>
  );
}
