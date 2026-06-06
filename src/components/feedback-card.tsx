"use client";

import {
  STATUS_LABELS,
  PRIORITY_LABELS,
  PRIORITY_COLORS,
} from "@/lib/constants";
import type { Ticket } from "@/lib/types";

interface FeedbackCardProps {
  ticket: Ticket;
  acting: boolean;
  error?: string;
  feedbackText: string;
  onFeedbackTextChange: (text: string) => void;
  onSatisfied: () => void;
  onUnsatisfied: () => void;
}

export function FeedbackCard({
  ticket,
  acting,
  error,
  feedbackText,
  onFeedbackTextChange,
  onSatisfied,
  onUnsatisfied,
}: FeedbackCardProps) {
  const statusLabel = STATUS_LABELS[ticket.status] || ticket.status;
  const priorityLabel = PRIORITY_LABELS[ticket.priority] || ticket.priority;
  const hasCost = ticket.materialCost > 0 || ticket.laborCost > 0;
  const isReturning = ticket.status === "doing" && ticket.satisfied === false;

  return (
    <div className="rounded-[14px] border border-slate-200 bg-white p-5 shadow-sm">
      {/* Card header */}
      <div className="mb-3 flex items-start justify-between">
        <div className="flex-1">
          <h3 className="text-[15px] font-bold text-slate-900">
            {ticket.title}
          </h3>
          <p className="mt-1 text-[12px] text-slate-500">
            {ticket.assignee}
            <span className="mx-2 text-slate-200">|</span>
            {new Date(ticket.updatedAt).toLocaleDateString("zh-CN")}
            {hasCost && (
              <>
                <span className="mx-2 text-slate-200">|</span>
                ¥{(ticket.materialCost + ticket.laborCost).toLocaleString()}
              </>
            )}
          </p>
        </div>
        {isReturning ? (
          <span className="inline-flex items-center gap-1 rounded-lg bg-blue-50 px-2.5 py-0.5 text-[11px] font-semibold text-blue-700">
            <span className="inline-block h-[5px] w-[5px] rounded-full bg-blue-500" />
            维修人员处理中
          </span>
        ) : (
          <span className="inline-flex items-center gap-1 rounded-lg bg-amber-50 px-2.5 py-0.5 text-[11px] font-semibold text-amber-700">
            <span className="inline-block h-[5px] w-[5px] rounded-full bg-amber-500" />
            {statusLabel}
          </span>
        )}
      </div>

      {/* Tag row */}
      <div className="mb-3 flex flex-wrap gap-1.5">
        <span
          className={`rounded-md px-2 py-0.5 text-[10px] font-medium ${PRIORITY_COLORS[ticket.priority]}`}
        >
          {priorityLabel}优先级
        </span>
        <span className="rounded-md bg-slate-100 px-2 py-0.5 text-[10px] font-medium text-slate-600">
          {ticket.assignee}
        </span>
      </div>

      {/* Error */}
      {error && (
        <div className="mb-3 rounded-lg border border-red-200 bg-red-50 p-2.5 text-[13px] text-red-700">
          {error}
        </div>
      )}

      {/* Feedback textarea & Action buttons — only for waiting_feedback */}
      {!isReturning && (
        <>
          <textarea
            placeholder="补充说明（选填）· 例如：维修速度快，师傅态度好"
            value={feedbackText}
            onChange={(e) => onFeedbackTextChange(e.target.value)}
            className="mb-3 min-h-[52px] w-full resize-none rounded-[10px] border-[1.5px] border-slate-200 bg-slate-50 px-3.5 py-2.5 text-[13px] text-slate-700 placeholder:text-slate-400 focus:border-blue-400 focus:outline-none focus:ring-2 focus:ring-blue-100"
          />

          <div className="flex gap-3">
            <button
              type="button"
              onClick={onSatisfied}
              disabled={acting}
              className="flex flex-1 items-center justify-center gap-1.5 rounded-[10px] bg-gradient-to-r from-blue-600 to-blue-700 px-4 py-2.5 text-sm font-semibold text-white shadow-[0_2px_8px_rgba(37,99,235,0.25)] transition-all hover:from-blue-700 hover:to-blue-800 disabled:opacity-50"
            >
              <svg
                className="h-4 w-4"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth={2.5}
                aria-hidden="true"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M20 6L9 17l-5-5"
                />
              </svg>
              确认已解决
            </button>
            <button
              type="button"
              onClick={onUnsatisfied}
              disabled={acting}
              className="flex items-center justify-center gap-1.5 rounded-[10px] border-[1.5px] border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-500 transition-all hover:border-red-200 hover:text-red-600 disabled:opacity-50"
            >
              <svg
                className="h-3.5 w-3.5"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth={2.5}
                aria-hidden="true"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M6 18L18 6M6 6l12 12"
                />
              </svg>
              未解决
            </button>
          </div>
        </>
      )}
    </div>
  );
}
