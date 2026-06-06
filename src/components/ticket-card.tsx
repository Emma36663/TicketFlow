"use client";

import type { Ticket, TicketPriority } from "@/lib/types";
import { STATUS_LABELS, STATUS_COLORS, PRIORITY_LABELS, PRIORITY_COLORS, PROBLEM_TYPE_LABELS } from "@/lib/ticket-constants";

interface TicketCardProps {
  ticket: Ticket;
  actions?: React.ReactNode;
}

export function TicketCard({ ticket, actions }: TicketCardProps) {
  const isFinalStatus = ticket.status === "waiting_feedback" || ticket.status === "completed" || ticket.status === "cancelled";
  const isOverdue = ticket.dueDate && new Date(ticket.dueDate) < new Date() && !isFinalStatus;

  return (
    <div className="rounded-lg border border-border bg-card p-4">
      <div className="flex items-start justify-between gap-3">
        <div className="flex-1 min-w-0">
          <h3 className="font-medium truncate">{ticket.title}</h3>
          {ticket.description && (
            <p className="text-sm text-muted-foreground mt-1 line-clamp-2">{ticket.description}</p>
          )}
        </div>
        <div className="flex gap-2 shrink-0">
          {ticket.problemType && (
            <span className="inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium bg-purple-50 text-purple-700">
              {PROBLEM_TYPE_LABELS[ticket.problemType] || ticket.problemType}
            </span>
          )}
          <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${STATUS_COLORS[ticket.status]}`}>
            {STATUS_LABELS[ticket.status]}
          </span>
          <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${PRIORITY_COLORS[ticket.priority]}`}>
            {PRIORITY_LABELS[ticket.priority]}
          </span>
        </div>
      </div>

      <div className="mt-3 flex items-center justify-between text-xs text-muted-foreground">
        <div className="flex gap-4">
          <span>提交者: {ticket.submitter}</span>
          {ticket.room && <span>房号: {ticket.room}</span>}
          {ticket.assignee && <span>指派给: {ticket.assignee}</span>}
          {ticket.dueDate && (
            <span className={isOverdue ? "text-red-600 font-medium" : ""}>
              到期: {ticket.dueDate}
              {isOverdue ? " (已逾期)" : ""}
            </span>
          )}
        </div>
        <span>{new Date(ticket.createdAt).toLocaleString("zh-CN")}</span>
      </div>

      {actions && <div className="mt-3 pt-3 border-t border-border">{actions}</div>}
    </div>
  );
}
