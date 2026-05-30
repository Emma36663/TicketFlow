"use client";

import * as Dialog from "@radix-ui/react-dialog";
import * as Separator from "@radix-ui/react-separator";
import { X, ArrowRight } from "lucide-react";
import Link from "next/link";
import type { Ticket } from "@/lib/types";
import { STATUS_LABELS, STATUS_COLORS, PRIORITY_LABELS, PRIORITY_COLORS } from "@/lib/constants";

interface TicketDetailDialogProps {
  ticket: Ticket | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function TicketDetailDialog({ ticket, open, onOpenChange }: TicketDetailDialogProps) {
  if (!ticket) return null;

  const isOverdue = ticket.dueDate && new Date(ticket.dueDate) < new Date() && ticket.status !== "done";

  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 bg-black/50 z-50 data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0" />
        <Dialog.Content className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full max-w-lg rounded-lg border border-border bg-card p-6 shadow-lg z-50">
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

          {/* 导航到调度中心 */}
          <Link
            href="/dispatch-center"
            className="flex items-center justify-center gap-2 w-full rounded-md border border-border bg-muted px-4 py-2.5 text-sm font-medium text-foreground hover:border-primary/50 hover:bg-primary/5 transition-colors"
          >
            前往调度中心
            <ArrowRight className="w-4 h-4" />
          </Link>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
