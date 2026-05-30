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
    } catch (e) {
      alert("网络错误");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex gap-2">
      {ticket.status === "dispatched" && (
        <button className="btn" disabled={loading} onClick={() => patchStatus("doing")}>
          开始修理
        </button>
      )}
      {ticket.status === "doing" && (
        <button className="btn btn-primary" disabled={loading} onClick={() => patchStatus("done")}>
          完成修理
        </button>
      )}
    </div>
  );
}
