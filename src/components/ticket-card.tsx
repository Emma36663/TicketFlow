"use client";

import type { Ticket } from "@/lib/types";
import { STATUS_LABELS, STATUS_COLORS, PRIORITY_LABELS, PRIORITY_COLORS, PROBLEM_TYPE_LABELS, BUILDING_LABELS } from "@/lib/ticket-constants";

interface TicketCardProps {
  ticket: Ticket;
  actions?: React.ReactNode;
}

export function TicketCard({ ticket, actions }: TicketCardProps) {
  const isFinalStatus = ticket.status === "waiting_feedback" || ticket.status === "completed" || ticket.status === "cancelled";
  const isOverdue = ticket.dueDate && !isFinalStatus && new Date(ticket.dueDate).setHours(0,0,0,0) < new Date().setHours(0,0,0,0);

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
          {ticket.attachments && ticket.attachments.length > 0 && (
            <span className="inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-medium bg-cyan-50 text-cyan-700">
              <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M18.375 12.739l-7.693 7.693a4.5 4.5 0 01-6.364-6.364l10.94-10.94A3 3 0 1119.5 7.372L8.552 18.32m.009-.01l-.01.01m5.699-9.941l-7.81 7.81a1.5 1.5 0 002.112 2.13" />
              </svg>
              {ticket.attachments.length}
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
          {ticket.address && <span>{BUILDING_LABELS[ticket.address] || ticket.address} {ticket.room || ""}</span>}
          {!ticket.address && ticket.room && <span>房号: {ticket.room}</span>}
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

      {/* Photo thumbnails */}
      {ticket.attachments && ticket.attachments.some((a) => a.type.startsWith("image/") && a.data) && (
        <div className="mt-2 flex gap-1.5 overflow-x-auto">
          {ticket.attachments
            .filter((a) => a.type.startsWith("image/") && a.data)
            .slice(0, 4)
            .map((att, i) => (
              <img
                key={i}
                src={att.data}
                alt={att.name}
                className="w-12 h-12 object-cover rounded border border-border shrink-0"
              />
            ))}
          {ticket.attachments.filter((a) => a.type.startsWith("image/") && a.data).length > 4 && (
            <span className="text-xs text-muted-foreground self-center shrink-0">
              +{ticket.attachments.filter((a) => a.type.startsWith("image/") && a.data).length - 4}
            </span>
          )}
        </div>
      )}

      {actions && <div className="mt-3 pt-3 border-t border-border">{actions}</div>}
    </div>
  );
}
