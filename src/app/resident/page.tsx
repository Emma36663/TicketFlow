"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import type { TicketPriority } from "@/lib/types";
import { useRequireAuth } from "@/components/session-provider";
import { useToast } from "@/components/toast";
import { TicketForm } from "@/components/ticket-form";
import { getBuildings, getUnits } from "@/lib/building-data";

export default function ResidentPage() {
  const { user, loading } = useRequireAuth("resident");
  const router = useRouter();
  const toast = useToast();
  const [formError, setFormError] = useState("");
  const [selectedFiles, setSelectedFiles] = useState<File[]>([]);
  const [selectedBuilding, setSelectedBuilding] = useState(user?.address || "building-1");
  const [selectedUnit, setSelectedUnit] = useState("");
  const [selectedRoom, setSelectedRoom] = useState("");

  const buildings = getBuildings();
  const availableUnits = getUnits(selectedBuilding);
  const currentUnit = availableUnits.find((u) => u.id === selectedUnit);
  const availableRooms = currentUnit?.rooms ?? [];

  async function handleSubmit(data: {
    title: string;
    description: string;
    priority: TicketPriority;
    dueDate: string;
    room?: string;
    phone?: string;
    problemType?: string;
    address?: string;
  }) {
    setFormError("");

    const address = selectedBuilding;
    const room = selectedRoom;

    // Attachments metadata
    const attachments = selectedFiles.map((f) => ({
      name: f.name,
      type: f.type,
      size: f.size,
    }));

    const res = await fetch("/api/tickets", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        title: data.title || (data.description ? data.description.slice(0, 30) : "报修申请"),
        description: data.description,
        room,
        phone: data.phone,
        address,
        attachments,
        priority: "medium",
        dueDate: "",
      }),
    });
    if (!res.ok) {
      const body = await res.json();
      setFormError(body.error || "提交失败");
      toast.error(body.error || "提交失败");
      return;
    }
    toast.success("工单已提交，等待调度员分配");
    router.push("/ticket-center");
  }

  if (loading || !user) {
    return <div className="flex items-center justify-center min-h-[60vh] text-muted-foreground">加载中...</div>;
  }

  return (
    <div className="mx-auto max-w-3xl px-4 py-8">
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">住户服务台</h1>
          <p className="text-sm text-muted-foreground mt-1">
            当前身份: {user.displayName}{user.room ? ` (${user.room})` : ""}
          </p>
        </div>
        <Link
          href="/resident/profile"
          className="inline-flex items-center gap-1 rounded-md border border-border bg-card px-3 py-2 text-sm hover:bg-muted transition-colors"
        >
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 6a3.75 3.75 0 1 1-7.5 0 3.75 3.75 0 0 1 7.5 0ZM4.501 20.118a7.5 7.5 0 0 1 14.998 0A17.933 17.933 0 0 1 12 21.75c-2.676 0-5.216-.584-7.499-1.632Z" />
          </svg>
          个人信息
        </Link>
      </div>

      <div className="mb-8">
        <h2 className="text-lg font-semibold mb-3">提交报修</h2>
        <TicketForm
          onSubmit={handleSubmit}
          error={formError}
          submitLabel="提交报修"
          showPriority={false}
          showDueDate={false}
          showTitle={false}
        >
          {/* 地址选择 — 级联：楼栋 → 单元 → 房号 */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-sm font-medium mb-1">楼栋 *</label>
              <select
                name="address"
                required
                value={selectedBuilding}
                onChange={(e) => { setSelectedBuilding(e.target.value); setSelectedUnit(""); setSelectedRoom(""); }}
                className="w-full rounded-md border border-border bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
              >
                {buildings.map((b) => (
                  <option key={b.id} value={b.id}>{b.name}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">单元 *</label>
              <select
                name="unit"
                required
                value={selectedUnit}
                onChange={(e) => setSelectedUnit(e.target.value)}
                disabled={availableUnits.length === 0}
                className="w-full rounded-md border border-border bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary disabled:opacity-50"
              >
                <option value="">请选择单元</option>
                {availableUnits.map((u) => (
                  <option key={u.id} value={u.id}>{u.name}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">房号 *</label>
              <select
                name="room"
                required
                disabled={availableRooms.length === 0}
                value={selectedRoom}
                onChange={(e) => setSelectedRoom(e.target.value)}
                className="w-full rounded-md border border-border bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary disabled:opacity-50"
              >
                {availableRooms.length === 0 ? (
                  <option value="">请先选择楼栋和单元</option>
                ) : (
                  availableRooms.map((r) => (
                    <option key={r} value={r}>{r}</option>
                  ))
                )}
              </select>
            </div>
          </div>

          {/* 联系电话 */}
          <div>
            <label className="block text-sm font-medium mb-1">联系电话 *</label>
            <input
              name="phone"
              required
              defaultValue={user.phone || undefined}
              placeholder="手机号码"
              className="w-full rounded-md border border-border bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
            />
          </div>

          {/* 附件上传 */}
          <div>
            <label className="block text-sm font-medium mb-1">附件（图片/文档/视频等）</label>
            <div className="flex items-center gap-3">
              <label className="cursor-pointer inline-flex items-center gap-1 rounded-md border border-border bg-background px-4 py-2 text-sm hover:bg-muted transition-colors">
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M3 16.5v2.25A2.25 2.25 0 0 0 5.25 21h13.5A2.25 2.25 0 0 0 21 18.75V16.5m-13.5-9L12 3m0 0 4.5 4.5M12 3v13.5" />
                </svg>
                选择文件
                <input
                  type="file"
                  multiple
                  accept="image/*,video/*,.pdf,.doc,.docx,.xls,.xlsx,.zip"
                  className="hidden"
                  onChange={(e) => {
                    const files = Array.from(e.target.files || []);
                    setSelectedFiles((prev) => [...prev, ...files]);
                  }}
                />
              </label>
              {selectedFiles.length > 0 && (
                <span className="text-sm text-muted-foreground">
                  已选 {selectedFiles.length} 个文件
                </span>
              )}
            </div>
            {selectedFiles.length > 0 && (
              <ul className="mt-2 space-y-1">
                {selectedFiles.map((f, i) => (
                  <li key={i} className="flex items-center gap-2 text-xs text-muted-foreground">
                    <svg className="w-3 h-3 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 14.25v-2.625a3.375 3.375 0 0 0-3.375-3.375h-1.5A1.125 1.125 0 0 1 13.5 7.125v-1.5a3.375 3.375 0 0 0-3.375-3.375H8.25m2.25 0H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 0 0-9-9Z" />
                    </svg>
                    <span className="truncate max-w-[200px]">{f.name}</span>
                    <span>({(f.size / 1024).toFixed(1)} KB)</span>
                    <button
                      type="button"
                      onClick={() => setSelectedFiles((prev) => prev.filter((_, j) => j !== i))}
                      className="text-red-500 hover:text-red-700 ml-auto"
                    >
                      删除
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </TicketForm>
      </div>

      <div className="flex items-center justify-between rounded-lg border border-border bg-card p-6">
        <div>
          <h2 className="text-lg font-semibold">我的工单</h2>
          <p className="text-sm text-muted-foreground mt-1">查看您提交的所有报修工单及处理进度</p>
        </div>
        <Link
          href="/ticket-center"
          className="inline-flex items-center gap-1 rounded-md bg-primary text-primary-foreground px-4 py-2 text-sm font-medium hover:bg-primary/90 transition-colors"
        >
          查看全部
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M13.5 4.5 21 12m0 0-7.5 7.5M21 12H3" />
          </svg>
        </Link>
      </div>
    </div>
  );
}
