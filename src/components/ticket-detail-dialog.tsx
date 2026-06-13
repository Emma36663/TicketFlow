"use client";

import { useState, useEffect } from "react";
import * as Dialog from "@radix-ui/react-dialog";
import * as Separator from "@radix-ui/react-separator";
import { X, ArrowRight, Phone } from "lucide-react";
import Link from "next/link";
import type { Ticket } from "@/lib/types";
import { ROLE_ROUTES } from "@/lib/role-config";
import { STATUS_LABELS, STATUS_COLORS, PRIORITY_LABELS, PRIORITY_COLORS } from "@/lib/constants";

interface TicketDetailDialogProps {
  ticket: Ticket | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

type TimelineEvent = {
  label: string;
  time: string | null;
  active: boolean;
};

function buildTimeline(ticket: Ticket): TimelineEvent[] {
  const statusOrder: string[] = [
    "submitted",
    "dispatched",
    "doing",
    "waiting_feedback",
    "completed",
  ];
  const statusIndex = statusOrder.indexOf(ticket.status);
  const createdAtStr = ticket.createdAt
    ? new Date(ticket.createdAt).toLocaleString("zh-CN")
    : null;

  const events: TimelineEvent[] = [
    { label: "创建工单", time: createdAtStr, active: true },
  ];

  if (ticket.assignee) {
    events.push({ label: "已指派技师", time: null, active: statusIndex >= 1 });
  }

  if (statusIndex >= 2) {
    events.push({ label: "开始维修", time: null, active: true });
  }

  if (statusIndex >= 3) {
    events.push({ label: "维修完成", time: null, active: true });
  }

  if (statusIndex >= 4) {
    events.push({ label: "等待评价", time: null, active: true });
  }

  if (
    ticket.status === "completed" ||
    (ticket.feedback && ticket.feedback.trim() !== "")
  ) {
    events.push({ label: "已评价", time: null, active: true });
  }

  return events;
}

type NavButton = {
  label: string;
  href: string;
} | null;

function getNavButton(status: string): NavButton {
  switch (status) {
    case "submitted":
      return { label: "前往调度中心", href: ROLE_ROUTES.dispatcher };
    case "dispatched":
    case "doing":
      return { label: "查看技师进度", href: ROLE_ROUTES.technician };
    case "waiting_feedback":
      return { label: "查看反馈", href: ROLE_ROUTES.resident };
    default:
      return null;
  }
}

export function TicketDetailDialog({ ticket, open, onOpenChange }: TicketDetailDialogProps) {
  const [technicianPhone, setTechnicianPhone] = useState<string | null>(null);

  // 工单在维修中时，获取维修人员电话
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- reset then fetch external data
    setTechnicianPhone(null);
    if (!ticket?.assigneeId) return;
    const inService = ["dispatched", "doing", "waiting_feedback"].includes(ticket.status);
    if (!inService) return;
    fetch(`/api/users/${ticket.assigneeId}`)
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data?.phone) setTechnicianPhone(data.phone);
      })
      .catch(() => { /* ignore fetch error */ });
  }, [ticket?.assigneeId, ticket?.status]);

  if (!ticket) return null;

  const terminalStatuses = ["waiting_feedback", "completed", "cancelled"];
  const isOverdue = ticket.dueDate && !terminalStatuses.includes(ticket.status) && new Date(ticket.dueDate).setHours(0,0,0,0) < new Date().setHours(0,0,0,0);
  const timeline = buildTimeline(ticket);
  const navButton = getNavButton(ticket.status);

  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 bg-black/50 z-50 data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0" />
        <Dialog.Content className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full max-w-lg rounded-lg border border-border bg-card p-6 shadow-lg z-50 max-h-[90vh] overflow-y-auto">
          {/* 头部：标题 + 关闭按钮 */}
          <div className="flex items-start justify-between gap-3">
            <Dialog.Title className="text-lg font-semibold">{ticket.title}</Dialog.Title>
            <Dialog.Close asChild>
              <button
                className="rounded-md p-1 text-muted-foreground hover:text-foreground hover:bg-muted transition-colors"
                aria-label="关闭"
              >
                <X className="w-5 h-5" />
              </button>
            </Dialog.Close>
          </div>

          {/* 状态和优先级标签 */}
          <div className="mt-3 flex gap-2">
            <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${STATUS_COLORS[ticket.status]}`}>
              {STATUS_LABELS[ticket.status]}
            </span>
            <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${PRIORITY_COLORS[ticket.priority]}`}>
              {PRIORITY_LABELS[ticket.priority]}
            </span>
            {isOverdue && (
              <span className="inline-flex items-center rounded-full bg-red-100 text-red-700 px-2.5 py-0.5 text-xs font-medium">
                已逾期
              </span>
            )}
          </div>

          <Separator.Root className="my-4 h-px bg-border" />

          {/* 描述 */}
          <div>
            <p className="text-sm font-medium text-muted-foreground mb-1">描述</p>
            <p className="text-sm whitespace-pre-wrap">{ticket.description || "暂无描述"}</p>
          </div>

          {/* 附件照片 */}
          {ticket.attachments && ticket.attachments.length > 0 && (
            <>
              <Separator.Root className="my-4 h-px bg-border" />
              <div>
                <p className="text-sm font-medium text-muted-foreground mb-2">
                  附件 ({ticket.attachments.length})
                </p>
                <div className="grid grid-cols-2 gap-2">
                  {ticket.attachments.map((att, i) => {
                    const isImage = att.type.startsWith("image/");
                    return (
                      <div key={i} className="rounded-md border border-border bg-muted/50 p-2">
                        {isImage && att.data ? (
                          <img
                            src={att.data}
                            alt={att.name}
                            className="w-full h-32 object-cover rounded"
                          />
                        ) : (
                          <div className="flex items-center gap-2 py-2 px-1">
                            <svg className="w-5 h-5 text-muted-foreground shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                              <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 14.25v-2.625a3.375 3.375 0 0 0-3.375-3.375h-1.5A1.125 1.125 0 0 1 13.5 7.125v-1.5a3.375 3.375 0 0 0-3.375-3.375H8.25m2.25 0H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 0 0-9-9Z" />
                            </svg>
                            <span className="text-xs text-muted-foreground truncate">{att.name}</span>
                          </div>
                        )}
                        <p className="text-xs text-muted-foreground mt-1 truncate">{att.name}</p>
                      </div>
                    );
                  })}
                </div>
              </div>
            </>
          )}

          <Separator.Root className="my-4 h-px bg-border" />

          {/* 详细信息 */}
          <div className="grid grid-cols-2 gap-3 text-sm">
            <div>
              <p className="text-muted-foreground">提交者</p>
              <p className="font-medium">{ticket.submitter}</p>
            </div>
            <div>
              <p className="text-muted-foreground">指派给</p>
              <p className="font-medium">{ticket.assignee || "未指派"}</p>
            </div>
            {technicianPhone && (
              <div>
                <p className="text-muted-foreground">维修电话</p>
                <p className="font-medium flex items-center gap-1 text-blue-600">
                  <Phone className="w-3.5 h-3.5" />
                  {technicianPhone}
                </p>
              </div>
            )}
            <div>
              <p className="text-muted-foreground">到期日期</p>
              <p className={`font-medium ${isOverdue ? "text-red-600" : ""}`}>
                {ticket.dueDate || "未设置"}
              </p>
            </div>
            <div>
              <p className="text-muted-foreground">创建时间</p>
              <p className="font-medium">{new Date(ticket.createdAt).toLocaleString("zh-CN")}</p>
            </div>
            <div className="col-span-2">
              <p className="text-muted-foreground">更新时间</p>
              <p className="font-medium">{new Date(ticket.updatedAt).toLocaleString("zh-CN")}</p>
            </div>
          </div>

          <Separator.Root className="my-4 h-px bg-border" />

          {/* 状态时间线 */}
          <div>
            <p className="text-sm font-medium text-muted-foreground mb-3">
              状态时间线
            </p>
            <div className="space-y-0">
              {timeline.map((event, index) => (
                <div key={event.label} className="flex gap-3">
                  <div className="flex flex-col items-center">
                    <div
                      className={`w-3 h-3 rounded-full border-2 flex-shrink-0 ${
                        event.active
                          ? "border-primary bg-primary"
                          : "border-muted-foreground/30 bg-transparent"
                      }`}
                    />
                    {index < timeline.length - 1 && (
                      <div
                        className={`w-0.5 flex-1 my-0.5 ${
                          timeline[index + 1].active
                            ? "bg-primary/40"
                            : "bg-muted-foreground/20"
                        }`}
                        style={{ minHeight: "20px" }}
                      />
                    )}
                  </div>
                  <div className="pb-4">
                    <p
                      className={`text-sm font-medium ${
                        event.active ? "text-foreground" : "text-muted-foreground/50"
                      }`}
                    >
                      {event.label}
                    </p>
                    {event.time && (
                      <p className="text-xs text-muted-foreground">
                        {event.time}
                      </p>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* 动态跳转按钮 */}
          {navButton && (
            <>
              <Separator.Root className="my-4 h-px bg-border" />
              <Link
                href={navButton.href}
                className="flex items-center justify-center gap-2 w-full rounded-md border border-border bg-muted px-4 py-2.5 text-sm font-medium text-foreground hover:border-primary/50 hover:bg-primary/5 transition-colors"
              >
                {navButton.label}
                <ArrowRight className="w-4 h-4" />
              </Link>
            </>
          )}
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
