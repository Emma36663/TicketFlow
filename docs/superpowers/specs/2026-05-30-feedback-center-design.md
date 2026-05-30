# Feedback Center 视觉设计升级

**日期:** 2026-05-30
**风格:** 专业沉稳 (Professional Clean)
**范围:** `src/app/feedback/page.tsx` 视觉重构 + `src/lib/constants.ts` 新增常量

---

## 1. 设计原则

- **专业感**: 蓝灰主色调，符合物业管理行业印象
- **层次清晰**: 按钮有主次、卡片有分层、信息有节奏
- **精致但不花哨**: 微妙渐变/阴影增强质感，不做夸张装饰

## 2. 页面结构 (自上而下)

```
┌─ 反馈中心 ════════════════ [● 满意度 83%] ─┐
├─ 张三 · 确认维修结果                        │
├─────────────────────────────────────────────┤
│  ┌─待确认──┐ ┌─已解决──┐ ┌──退回─────┐     │
│  │  2 个   │ │  15 个  │ │  3 个     │     │
│  └─────────┘ └─────────┘ └───────────┘     │
│                                             │
│  ▎等待确认 (2)                               │
│  ┌───────────────────────────────────┐     │
│  │ 水管漏水维修           ⬤ 待反馈  │     │
│  │ 👨‍🔧 李师傅 | 📅 5/29 | 💰 ¥200    │     │
│  │ 🔴高优先级 · 📍3栋502 · 🛠水管   │     │
│  │ ┌─────────────────────────────┐   │     │
│  │ │ 补充说明...                 │   │     │
│  │ └─────────────────────────────┘   │     │
│  │ [✓ 确认已解决]  [✕ 未解决]      │     │
│  └───────────────────────────────────┘     │
│                                             │
│  ┌───────────────────────────────────┐     │
│  │ 📊 最近反馈             查看全部 → │     │
│  │ "维修很快，师傅态度好" — 5/27    │     │
│  └───────────────────────────────────┘     │
└─────────────────────────────────────────────┘
```

## 3. 组件改动清单

### 3.1 页面外层

| 项 | 当前 | 改为 |
|----|------|------|
| 背景 | `bg-white` 纯白 | `bg-gradient-to-b from-slate-50 to-slate-100` |
| 最大宽度 | `max-w-3xl` | 保持 |
| 标题 | 纯文字 | 加 `letter-spacing: -0.02em` |
| 满意度徽章 | 无 | 右上角小卡片 `满意度 83%` |

### 3.2 统计卡片行

新增 3 个统计卡片（待确认/已解决/退回），接到 `fetchTickets` 时计算：

```tsx
stats: { pending: number; resolved: number; returned: number }
```

卡片样式：`bg-white border rounded-xl p-3.5 shadow-sm`，大数字 `text-2xl font-extrabold` + 小标签 `text-[11px] text-slate-400`。

### 3.3 工单卡片 (FeedbackCard)

| 元素 | 改动 |
|------|------|
| 圆角 | `rounded-lg` → `rounded-[14px]` |
| 内边距 | `p-4` → `p-5` |
| 阴影 | 无 → `shadow-sm` |
| 标题字号 | `font-semibold` → `font-bold text-[15px]` |
| 信息行 | 新增分隔符样式信息行: 维修员 \| 日期 \| 费用 |
| 标签行 | 新增: 优先级 · 地址 · 类别 (小灰色标签) |
| 状态徽章 | 单色 → 色点 + 文字 (如 🟡 待反馈) |
| textarea | `min-h-[60px]` → `min-h-[52px]`，`rounded-md` → `rounded-[10px]`，`border` → `border-[1.5px]`，`bg-background` → `bg-slate-50` |
| "已解决"按钮 | 纯色 `bg-green-500` → `bg-gradient-to-r from-blue-600 to-blue-700`，`shadow-[0_2px_8px_rgba(37,99,235,0.25)]`，`rounded-[10px]` |
| "未解决"按钮 | 纯色 `bg-red-500` → `bg-white text-slate-500 border-[1.5px] border-slate-200`，幽灵按钮 |

### 3.4 最近反馈快览

目标：在卡片列表下方放一条"最近反馈"摘要，从已完成的工单中取最新一条：

```tsx
// 取最新一条 completed 且有 feedback 的工单
const lastFeedback = tickets
  .filter(t => t.status === 'completed' && t.feedback)
  .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))[0];
```

只在有数据时显示。卡片样式与统计卡片一致，格式 `📊 最近反馈 | "反馈内容" — 日期 | 查看全部 →`。

### 3.5 空状态

```tsx
// 当 tickets.length === 0
<div className="flex flex-col items-center justify-center py-16 text-slate-400">
  <div className="text-4xl mb-3">📋</div>
  <p className="text-sm font-medium">暂无待评价工单</p>
  <p className="text-xs mt-1">维修完成后，工单会出现在这里</p>
</div>
```

### 3.6 section 标题

`等待确认 (N)` 左侧加蓝色竖线装饰：

```html
<div className="flex items-center gap-2 mb-3.5">
  <div className="w-[3px] h-[18px] rounded-sm bg-blue-600" />
  <h2 className="text-[15px] font-bold text-slate-900">等待确认 ({tickets.length})</h2>
</div>
```

## 4. 常量新增

`src/lib/constants.ts` 新增：

```ts
export const FEEDBACK_STATS_COLORS: Record<string, string> = {
  pending: "text-amber-500",
  resolved: "text-green-500",
  returned: "text-red-500",
} as const;
```

## 5. 不做的

- ❌ 不引入新 npm 包 (动画库、图标库等)
- ❌ 不修改 `layout.tsx` 或 `app-shell.tsx`
- ❌ 不修改 API / 数据层
- ❌ 不在本次加"查看全部"历史记录页面
- ❌ 不改其他模块的样式

## 6. 改动文件

| 文件 | 改动 |
|------|------|
| `src/app/feedback/page.tsx` | 全面视觉重构，保持功能不变 |
| `src/lib/constants.ts` | 新增 `FEEDBACK_STATS_COLORS` |
