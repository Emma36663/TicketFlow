# Feedback Center Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 维修员完成维修后，住户在 Feedback Center 页面确认是否解决并填写反馈。

**Architecture:** 扩展现有 TicketStatus 增加 `waiting_feedback` 和 `completed`；修改 completer 页面完工目标为 `waiting_feedback`；新增 `/feedback` 页面展示待确认工单，通过"已解决"/"未解决"按钮切换状态。

**Tech Stack:** Next.js 16 App Router, React 19, TypeScript, Tailwind CSS 4

**Spec:** `openspec/changes/feedback-center/2026-05-30-feedback-center-spec.md`

---

### Task 1: Update Type Definitions

**Files:**
- Modify: `src/lib/types.ts:1-2,13-26`

- [ ] **Step 1: Add new statuses to TicketStatus and new fields to Ticket**

```ts
export type TicketStatus = "submitted" | "dispatched" | "doing" | "done" | "waiting_feedback" | "completed";
export type TicketPriority = "low" | "medium" | "high";
export type UserRole = "submitter" | "dispatcher" | "completer";

export interface User {
  id: string;
  username: string;
  password: string;
  role: UserRole;
  displayName: string;
}

export interface Ticket {
  id: string;
  title: string;
  description: string;
  status: TicketStatus;
  priority: TicketPriority;
  assignee: string;
  assigneeId: string;
  submitter: string;
  submitterId: string;
  dueDate: string;
  createdAt: string;
  updatedAt: string;
  satisfied?: boolean;
  feedback?: string;
}
```

- [ ] **Step 2: Verify build compiles**

Run: `npx tsc --noEmit`
Expected: No errors related to TicketStatus or Ticket.

- [ ] **Step 3: Commit**

```bash
git add src/lib/types.ts
git commit -m "feat: add waiting_feedback and completed statuses, satisfied and feedback fields to Ticket

Co-Authored-By: Claude Opus 4.6 <noreply@anthropic.com>"
```

---

### Task 2: Add Status Labels and Colors

**Files:**
- Modify: `src/lib/constants.ts:1-13`

- [ ] **Step 1: Add `waiting_feedback` and `completed` to STATUS_LABELS and STATUS_COLORS**

```ts
const STATUS_LABELS: Record<string, string> = {
  submitted: "已提交",
  dispatched: "已调度",
  doing: "进行中",
  done: "已完成",
  waiting_feedback: "等待评价",
  completed: "已完成",
};

const STATUS_COLORS: Record<string, string> = {
  submitted: "bg-gray-100 text-gray-800",
  dispatched: "bg-blue-100 text-blue-800",
  doing: "bg-yellow-100 text-yellow-800",
  done: "bg-green-100 text-green-800",
  waiting_feedback: "bg-pink-100 text-pink-800",
  completed: "bg-green-100 text-green-800",
};
```

- [ ] **Step 2: Commit**

```bash
git add src/lib/constants.ts
git commit -m "feat: add waiting_feedback and completed status labels and colors

Co-Authored-By: Claude Opus 4.6 <noreply@anthropic.com>"
```

---

### Task 3: Update Completer Page to Use `waiting_feedback`

**Files:**
- Modify: `src/app/completer/page.tsx:84-98`

- [ ] **Step 1: Change "标记完成" button to transition to `waiting_feedback` instead of `done`**

The current code at line 86:
```tsx
onClick={() => handleAction(ticket.id, "done")}
```
Change to:
```tsx
onClick={() => handleAction(ticket.id, "waiting_feedback")}
```

The status display at line 96-98 needs to handle both `done` and `waiting_feedback` as the "completed" state:

```tsx
{ticket.status === "done" && (
  <span className="text-sm text-green-600 font-medium">已完成</span>
)}
```
Change to:
```tsx
{(ticket.status === "done" || ticket.status === "waiting_feedback" || ticket.status === "completed") && (
  <span className="text-sm text-green-600 font-medium">已完成</span>
)}
```

- [ ] **Step 2: Verify the change**

Run: `npx tsc --noEmit`
Expected: No errors.

- [ ] **Step 3: Commit**

```bash
git add src/app/completer/page.tsx
git commit -m "feat: completer marks ticket as waiting_feedback instead of done

Co-Authored-By: Claude Opus 4.6 <noreply@anthropic.com>"
```

---

### Task 4: Add Status Transition Rules for Submitter

**Files:**
- Modify: `src/app/api/tickets/[id]/route.ts:27-40,63-76`

- [ ] **Step 1: Add submitter transitions to VALID_TRANSITIONS**

Update the `VALID_TRANSITIONS` object. Add a `submitter` entry:

```ts
const VALID_TRANSITIONS: Record<string, TicketStatus[]> = {
  dispatcher: {
    submitted: ["dispatched"],
    dispatched: [],
    doing: [],
    done: [],
    waiting_feedback: [],
    completed: [],
  } as unknown as Record<string, TicketStatus[]>,
  completer: {
    submitted: [],
    dispatched: ["doing"],
    doing: ["waiting_feedback"],
    done: [],
    waiting_feedback: [],
    completed: [],
  } as unknown as Record<string, TicketStatus[]>,
  submitter: {
    submitted: [],
    dispatched: [],
    doing: [],
    done: [],
    waiting_feedback: ["completed", "doing"],
    completed: [],
  } as unknown as Record<string, TicketStatus[]>,
};
```

Note: completer's `doing` transition also changes from `["done"]` to `["waiting_feedback"]`.

- [ ] **Step 2: Verify build compiles**

Run: `npx tsc --noEmit`
Expected: No errors.

- [ ] **Step 3: Commit**

```bash
git add src/app/api/tickets/[id]/route.ts
git commit -m "feat: add submitter status transitions for feedback flow

Co-Authored-By: Claude Opus 4.6 <noreply@anthropic.com>"
```

---

### Task 5: Create Feedback Center Page

**Files:**
- Create: `src/app/feedback/page.tsx`

- [ ] **Step 1: Create the Feedback Center page component**

```tsx
"use client";

import { useState, useEffect, useCallback } from "react";
import type { Ticket } from "@/lib/types";
import { useRequireAuth } from "@/components/session-provider";
import { STATUS_LABELS, STATUS_COLORS } from "@/lib/constants";

export default function FeedbackPage() {
  const { user, loading } = useRequireAuth("submitter");
  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [acting, setActing] = useState<string | null>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const fetchTickets = useCallback(async () => {
    const res = await fetch("/api/tickets");
    if (res.ok) {
      const all = await res.json();
      setTickets(all.filter((t: Ticket) => t.status === "waiting_feedback"));
    }
  }, []);

  useEffect(() => {
    if (user) fetchTickets();
  }, [user, fetchTickets]);

  async function handleFeedback(ticketId: string, satisfied: boolean, feedback: string) {
    setActing(ticketId);
    setErrors((e) => ({ ...e, [ticketId]: "" }));

    const newStatus = satisfied ? "completed" : "doing";
    const body: Record<string, unknown> = { status: newStatus, satisfied };
    if (feedback.trim()) {
      body.feedback = feedback.trim();
    }

    const res = await fetch(`/api/tickets/${ticketId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });

    if (!res.ok) {
      const err = await res.json();
      setErrors((e) => ({ ...e, [ticketId]: err.error || "操作失败" }));
    }

    setActing(null);
    fetchTickets();
  }

  if (loading || !user) {
    return (
      <div className="flex items-center justify-center min-h-[60vh] text-muted-foreground">
        加载中...
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-3xl px-4 py-8">
      <div className="mb-6">
        <h1 className="text-2xl font-bold">反馈中心</h1>
        <p className="text-sm text-muted-foreground mt-1">
          当前身份: {user.displayName} — 确认维修是否已完成
        </p>
      </div>

      <div>
        <h2 className="text-lg font-semibold mb-3">等待确认 ({tickets.length})</h2>
        {tickets.length === 0 ? (
          <div className="rounded-lg border border-dashed border-border p-8 text-center text-muted-foreground">
            暂无待评价工单
          </div>
        ) : (
          <div className="space-y-3">
            {[...tickets].reverse().map((ticket) => (
              <FeedbackCard
                key={ticket.id}
                ticket={ticket}
                acting={acting === ticket.id}
                error={errors[ticket.id]}
                onSatisfied={() => {
                  const textarea = document.getElementById(`feedback-${ticket.id}`) as HTMLTextAreaElement;
                  handleFeedback(ticket.id, true, textarea?.value || "");
                }}
                onUnsatisfied={() => {
                  const textarea = document.getElementById(`feedback-${ticket.id}`) as HTMLTextAreaElement;
                  handleFeedback(ticket.id, false, textarea?.value || "");
                }}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

function FeedbackCard({
  ticket,
  acting,
  error,
  onSatisfied,
  onUnsatisfied,
}: {
  ticket: Ticket;
  acting: boolean;
  error?: string;
  onSatisfied: () => void;
  onUnsatisfied: () => void;
}) {
  const statusLabel = STATUS_LABELS[ticket.status] || ticket.status;
  const statusColor = STATUS_COLORS[ticket.status] || "bg-gray-100 text-gray-800";

  return (
    <div className="rounded-lg border border-border bg-card p-4">
      <div className="flex items-start justify-between mb-2">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <h3 className="font-semibold">{ticket.title}</h3>
            <span className={`inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium ${statusColor}`}>
              {statusLabel}
            </span>
          </div>
          <p className="text-sm text-muted-foreground">
            维修员: {ticket.assignee} &nbsp;|&nbsp; 更新于: {new Date(ticket.updatedAt).toLocaleDateString("zh-CN")}
          </p>
        </div>
      </div>

      {error && (
        <div className="rounded-md bg-red-50 border border-red-200 p-2 text-sm text-red-700 mb-3">
          {error}
        </div>
      )}

      <textarea
        id={`feedback-${ticket.id}`}
        placeholder="补充说明（选填）..."
        className="w-full rounded-md border border-border bg-background px-3 py-2 text-sm mb-3 min-h-[60px] focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
      />

      <div className="flex gap-3">
        <button
          onClick={onSatisfied}
          disabled={acting}
          className="inline-flex items-center gap-1 rounded-md bg-green-500 text-white px-4 py-1.5 text-sm font-medium hover:bg-green-600 disabled:opacity-50 transition-colors"
        >
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="m4.5 12.75 6 6 9-13.5" />
          </svg>
          已解决
        </button>
        <button
          onClick={onUnsatisfied}
          disabled={acting}
          className="inline-flex items-center gap-1 rounded-md bg-red-500 text-white px-4 py-1.5 text-sm font-medium hover:bg-red-600 disabled:opacity-50 transition-colors"
        >
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M6 18 18 6M6 6l12 12" />
          </svg>
          未解决
        </button>
      </div>
    </div>
  );
}
```

- [ ] **Step 2: Verify build compiles**

Run: `npx tsc --noEmit`
Expected: No errors.

- [ ] **Step 3: Commit**

```bash
git add src/app/feedback/page.tsx
git commit -m "feat: add Feedback Center page for resident ticket confirmation

Co-Authored-By: Claude Opus 4.6 <noreply@anthropic.com>"
```

---

### Task 6: Add Feedback Center to Navigation

**Files:**
- Modify: `src/components/app-shell.tsx:29-33`

- [ ] **Step 1: Add Feedback Center link to navItems**

Add `/feedback` to the nav items in `AppShell`:

```tsx
const navItems: Record<string, string> = {
  submitter: "/submitter",
  dispatcher: "/dispatcher",
  completer: "/completer",
  feedback: "/feedback",
};
```

Also add the label:

```tsx
const ROLE_LABELS: Record<string, string> = {
  submitter: "提交者",
  dispatcher: "调度者",
  completer: "完成者",
  feedback: "反馈中心",
};
```

- [ ] **Step 2: Commit**

```bash
git add src/components/app-shell.tsx
git commit -m "feat: add Feedback Center to navigation

Co-Authored-By: Claude Opus 4.6 <noreply@anthropic.com>"
```

---

### Task 7: End-to-End Verification

- [ ] **Step 1: Start dev server and test the flow**

```bash
npx next dev
```

Manual test steps:
1. Login as `zhangsan` (submitter) → should see 提交者工作台 and 反馈中心 in nav
2. Login as `wangwu` (completer) → mark a ticket "标记完成" → should go to `waiting_feedback`
3. Login as `zhangsan` → go to 反馈中心 → should see the ticket
4. Click "已解决" → ticket should disappear, status becomes `completed`
5. For another ticket, click "未解决" → ticket should disappear, status returns to `doing` (visible in completer portal)

- [ ] **Step 2: Verify no regressions**

Run: `npx tsc --noEmit`
Expected: Clean compile, no errors.
