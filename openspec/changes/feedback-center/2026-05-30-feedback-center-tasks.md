# Tasks: Feedback Center 视觉升级

## Task List

- [ ] **Task 1: 新增常量** — `src/lib/constants.ts` 添加 `FEEDBACK_STATS_COLORS`
- [ ] **Task 2: 重构 fetchTickets** — 获取全部工单用于统计计算，分离 `allTickets` 和 `tickets`
- [ ] **Task 3: 重构页面头部** — 标题 + 满意度徽章
- [ ] **Task 4: 新增统计卡片行** — StatsCard × 3（待确认/已解决/退回）
- [ ] **Task 5: 新增 section 标题** — 左侧蓝色竖线 + "等待确认 (N)"
- [ ] **Task 6: 重写 FeedbackCard 视觉** — 圆角/阴影/标签行/按钮样式
- [ ] **Task 7: 新增最近反馈快览** — LastFeedback 卡片
- [ ] **Task 8: 升级空状态** — 图标 + 双行文案
- [ ] **Task 9: 页面背景渐变** — from-slate-50 to-slate-100
- [ ] **Task 10: 提交并推送**

## Dependencies

- Task 2 依赖 Task 1 (统计需要常量)
- Task 4 依赖 Task 2 (统计数据来自 allTickets)
- Task 5, 6, 7, 8, 9 依赖 Task 2 (UI 改动需要新的数据结构)
- Task 10 依赖全部完成

## Priorities

- **高**: Task 1 (基础设施)
- **高**: Task 2 (数据层改造，后面全依赖它)
- **中**: Task 3-9 (UI 层，顺序可调)
- **低**: Task 10 (收尾)

## Tasks Detail

---

### Task 1: 新增常量

**文件:** `src/lib/constants.ts` — 末尾追加

```ts
export const FEEDBACK_STATS_COLORS = {
  pending: "text-amber-500",
  resolved: "text-green-500",
  returned: "text-red-500",
} as const;
```

---

### Task 2: 重构 fetchTickets

**文件:** `src/app/feedback/page.tsx` — 修改 `fetchTickets` 和新增状态

新增 `allTickets` state：

```tsx
const [allTickets, setAllTickets] = useState<Ticket[]>([]);
const [tickets, setTickets] = useState<Ticket[]>([]);
```

修改 `fetchTickets`：

```tsx
const fetchTickets = useCallback(async () => {
  const res = await fetch("/api/tickets");
  if (res.ok) {
    const all: Ticket[] = await res.json();
    setAllTickets(all);
    setTickets(all.filter((t) => t.status === "waiting_feedback"));
  }
}, []);
```

新增 stats 和满意度计算：

```tsx
const pending = tickets.length;
const resolved = allTickets.filter(t => t.status === "completed").length;
const returned = allTickets.filter(t => t.status === "doing" && t.satisfied === false).length;
const satisfactionRate = pending + resolved + returned > 0
  ? Math.round((resolved / (pending + resolved + returned)) * 100)
  : 0;
```

最新反馈：

```tsx
const lastFeedback = allTickets
  .filter(t => t.status === "completed" && t.feedback)
  .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))[0] || null;
```

---

### Task 3: 重构页面头部

**文件:** `src/app/feedback/page.tsx` — 替换现有 header JSX

```tsx
<div className="mb-6">
  <div className="flex items-end justify-between">
    <h1 className="text-[26px] font-extrabold text-slate-900 tracking-[-0.02em]">反馈中心</h1>
    <div className="flex items-center gap-1.5 rounded-[10px] border border-slate-200 bg-white px-3 py-1.5 text-xs text-slate-500 shadow-sm">
      <span className="inline-block h-2 w-2 rounded-full bg-green-500" />
      <span>满意度 {satisfactionRate}%</span>
    </div>
  </div>
  <p className="mt-1 text-[13px] text-slate-500">{user.displayName} · 确认维修结果</p>
</div>
```

---

### Task 4: 新增统计卡片行

**文件:** `src/app/feedback/page.tsx` — 在 header 后插入

```tsx
<div className="mb-6 grid grid-cols-3 gap-2.5">
  <div className="rounded-xl border border-slate-200 bg-white p-3.5 shadow-sm">
    <div className="text-[11px] font-medium uppercase tracking-wider text-slate-400">待确认</div>
    <div className="mt-1 flex items-baseline gap-1">
      <span className="text-[28px] font-extrabold text-amber-500">{pending}</span>
      <span className="text-xs text-slate-400">个工单</span>
    </div>
  </div>
  <div className="rounded-xl border border-slate-200 bg-white p-3.5 shadow-sm">
    <div className="text-[11px] font-medium uppercase tracking-wider text-slate-400">已解决</div>
    <div className="mt-1 flex items-baseline gap-1">
      <span className="text-[28px] font-extrabold text-green-500">{resolved}</span>
      <span className="text-xs text-slate-400">个工单</span>
    </div>
  </div>
  <div className="rounded-xl border border-slate-200 bg-white p-3.5 shadow-sm">
    <div className="text-[11px] font-medium uppercase tracking-wider text-slate-400">退回</div>
    <div className="mt-1 flex items-baseline gap-1">
      <span className="text-[28px] font-extrabold text-red-500">{returned}</span>
      <span className="text-xs text-slate-400">个工单</span>
    </div>
  </div>
</div>
```

---

### Task 5: 新增 section 标题

**文件:** `src/app/feedback/page.tsx` — 替换现有 `<h2>等待确认 ({tickets.length})</h2>`

```tsx
<div className="mb-3.5 flex items-center gap-2">
  <div className="h-[18px] w-[3px] rounded-sm bg-blue-600" />
  <h2 className="text-[15px] font-bold text-slate-900">
    等待确认 ({tickets.length})
  </h2>
</div>
```

---

### Task 6: 重写 FeedbackCard 视觉

**文件:** `src/app/feedback/page.tsx` — 替换整个 FeedbackCard 组件

```tsx
function FeedbackCard({
  ticket, acting, error, feedbackText, onFeedbackTextChange, onSatisfied, onUnsatisfied,
}: {
  ticket: Ticket;
  acting: boolean;
  error?: string;
  feedbackText: string;
  onFeedbackTextChange: (text: string) => void;
  onSatisfied: () => void;
  onUnsatisfied: () => void;
}) {
  const statusLabel = STATUS_LABELS[ticket.status] || ticket.status;
  const priorityLabel = PRIORITY_LABELS[ticket.priority] || ticket.priority;

  return (
    <div className="rounded-[14px] border border-slate-200 bg-white p-5 shadow-sm">
      {/* 卡片头部: 标题 + 状态徽章 */}
      <div className="mb-3 flex items-start justify-between">
        <div className="flex-1">
          <h3 className="text-[15px] font-bold text-slate-900">{ticket.title}</h3>
          <p className="mt-1 text-[12px] text-slate-500">
            {ticket.assignee}
            <span className="mx-2 text-slate-200">|</span>
            {new Date(ticket.updatedAt).toLocaleDateString("zh-CN")}
            {(ticket.materialCost > 0 || ticket.laborCost > 0) && (
              <>
                <span className="mx-2 text-slate-200">|</span>
                ¥{(ticket.materialCost + ticket.laborCost).toLocaleString()}
              </>
            )}
          </p>
        </div>
        <span className="inline-flex items-center gap-1 rounded-lg bg-amber-50 px-2.5 py-0.5 text-[11px] font-semibold text-amber-700">
          <span className="inline-block h-[5px] w-[5px] rounded-full bg-amber-500" />
          {statusLabel}
        </span>
      </div>

      {/* 标签行: 优先级 · 地址 */}
      <div className="mb-3 flex flex-wrap gap-1.5">
        <span className="rounded-md bg-slate-100 px-2 py-0.5 text-[10px] font-medium text-slate-600">
          {PRIORITY_COLORS[ticket.priority]?.includes("red") ? "🔴" : PRIORITY_COLORS[ticket.priority]?.includes("blue") ? "🔵" : "⚪"} {priorityLabel}优先级
        </span>
      </div>

      {/* 错误提示 */}
      {error && (
        <div className="mb-3 rounded-lg border border-red-200 bg-red-50 p-2.5 text-[13px] text-red-700">
          {error}
        </div>
      )}

      {/* 反馈文本框 */}
      <textarea
        placeholder="补充说明（选填）· 例如：维修速度快，师傅态度好"
        value={feedbackText}
        onChange={(e) => onFeedbackTextChange(e.target.value)}
        className="mb-3 min-h-[52px] w-full resize-none rounded-[10px] border-[1.5px] border-slate-200 bg-slate-50 px-3.5 py-2.5 text-[13px] text-slate-700 placeholder:text-slate-400 focus:border-blue-400 focus:outline-none focus:ring-2 focus:ring-blue-100"
      />

      {/* 操作按钮 */}
      <div className="flex gap-3">
        <button
          type="button"
          onClick={onSatisfied}
          disabled={acting}
          className="flex flex-1 items-center justify-center gap-1.5 rounded-[10px] bg-gradient-to-r from-blue-600 to-blue-700 px-4 py-2.5 text-sm font-semibold text-white shadow-[0_2px_8px_rgba(37,99,235,0.25)] transition-all hover:from-blue-700 hover:to-blue-800 disabled:opacity-50"
        >
          <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5} aria-hidden="true">
            <path strokeLinecap="round" strokeLinejoin="round" d="M20 6L9 17l-5-5" />
          </svg>
          确认已解决
        </button>
        <button
          type="button"
          onClick={onUnsatisfied}
          disabled={acting}
          className="flex items-center justify-center gap-1.5 rounded-[10px] border-[1.5px] border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-500 transition-all hover:border-red-200 hover:text-red-600 disabled:opacity-50"
        >
          <svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5} aria-hidden="true">
            <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
          </svg>
          未解决
        </button>
      </div>
    </div>
  );
}
```

注意: 需要在 import 中添加 `PRIORITY_LABELS` 和 `PRIORITY_COLORS`。

---

### Task 7: 新增最近反馈快览

**文件:** `src/app/feedback/page.tsx` — 在工单列表 `</div>` 后插入

只在 `lastFeedback` 存在且当前无待确认工单时显示（或始终在有数据时显示在底部）：

```tsx
{lastFeedback && tickets.length > 0 && (
  <div className="mt-4 flex items-center justify-between rounded-xl border border-slate-200 bg-white p-3.5 shadow-sm">
    <div className="flex items-center gap-2.5">
      <div className="flex h-9 w-9 items-center justify-center rounded-[10px] bg-gradient-to-br from-blue-50 to-blue-100 text-lg">
        📊
      </div>
      <div>
        <div className="text-[13px] font-semibold text-slate-900">最近反馈</div>
        <div className="text-[11px] text-slate-500">
          &ldquo;{lastFeedback.feedback}&rdquo; — {new Date(lastFeedback.updatedAt).toLocaleDateString("zh-CN")}
        </div>
      </div>
    </div>
    <span className="text-[11px] font-medium text-blue-600">查看全部 &rarr;</span>
  </div>
)}
```

---

### Task 8: 升级空状态

**文件:** `src/app/feedback/page.tsx` — 替换现有空状态 JSX

```tsx
{tickets.length === 0 ? (
  <div className="flex flex-col items-center justify-center py-16 text-slate-400">
    <div className="mb-3 text-4xl">📋</div>
    <p className="text-sm font-medium text-slate-500">暂无待评价工单</p>
    <p className="mt-1 text-xs text-slate-400">维修完成后，工单会出现在这里</p>
  </div>
) : (
  // ... 工单列表 ...
)}
```

---

### Task 9: 页面背景渐变

**文件:** `src/app/feedback/page.tsx` — 修改最外层 div 的 className

```tsx
<div className="min-h-[60vh] bg-gradient-to-b from-slate-50 to-slate-100 px-4 py-8">
  <div className="mx-auto max-w-3xl">
    {/* 全部内容 */}
  </div>
</div>
```

原来的 `<div className="mx-auto max-w-3xl px-4 py-8">` 替换为上面的嵌套结构。

---

### Task 10: 提交并推送

```bash
git add src/lib/constants.ts src/app/feedback/page.tsx
git commit -m "feat: redesign Feedback Center with professional clean style"
git push
```

---

## 2026-06-05 第二阶段 UX 优化

**任务**: 反馈中心 UX 优化（Task 5）
**依赖**: Task 1 (Toast 组件) ✅
**来源**: `docs/UX_IMPROVEMENT_PLAN.md`

### 高管部署指令

- 所有操作前加确认弹窗：未解决 → "确认未解决？工单将退回维修人员重新处理"；已解决 → "确认工单已解决？"
- 反馈操作后 toast 引导：未解决 → "维修人员将重新处理，请耐心等待"；已解决 → "感谢评价，工单已完成"
- 修复 bug：顶部"查看全部" `<span>` 改为 `<Link>` 指向 `/ticket-center`
- `doing + satisfied===false` 的工单显示"维修人员处理中"标签
- 保持现有统计卡片不变（总数/已解决/未解决/满意度率已正确）

### 时间线

| 时间 | 事件 |
|------|------|
| 上午 | 高管审查 UX Improvement Plan，确认反馈中心任务范围 |
| 中午 | 高管在 conversation-log 下达部署指令，分配给 feedback-agent |
| 下午 | 待执行 |
| 傍晚 | 待验收 |
