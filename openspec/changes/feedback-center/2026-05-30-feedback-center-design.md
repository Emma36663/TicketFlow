# Design: Feedback Center 视觉升级

## Architecture

Feedback Center 是一个客户端渲染的单页面组件 (`src/app/feedback/page.tsx`)，无额外路由依赖。

```
┌─ src/app/feedback/page.tsx ────────────────────────┐
│  FeedbackPage (主组件)                              │
│  ├── 页面头部 (标题 + 满意度徽章)                     │
│  ├── StatsRow (统计卡片: 待确认/已解决/退回)          │
│  ├── 工单列表 (FeedbackCard × N)                    │
│  │   ├── 卡片头部 (标题 + 状态点)                     │
│  │   ├── 信息行 (维修员 | 日期 | 费用)                │
│  │   ├── 标签行 (优先级 · 地址 · 类别)                │
│  │   ├── textarea (反馈文字)                         │
│  │   ├── 按钮组 ("确认已解决" / "未解决")             │
│  │   └── 错误提示                                    │
│  └── LastFeedback (最近反馈快览)                     │
├── src/lib/constants.ts (FEEDBACK_STATS_COLORS)      │
└── src/lib/types.ts (无改动)                         │
```

数据流保持现有 fetch API 模式不变。`fetchTickets` 只获取 `waiting_feedback` 状态的工单用于列表展示。额外请求所有工单用于统计和最近反馈。

## Component Tree

```
FeedbackPage (主页面)
├── StatsBar (3个统计卡片)
│   ├── StatCard (待确认: count + label)
│   ├── StatCard (已解决: count + label)
│   └── StatCard (退回: count + label)
├── FeedbackCard[] (工单卡片列表)
│   ├── CardHeader (标题 + 状态点徽章)
│   ├── InfoRow (维修员 | 日期 | 费用)
│   ├── TagRow (优先级 · 地址 · 类别)
│   ├── FeedbackTextarea (选填文本框)
│   └── ActionButtons (已解决/未解决)
├── LastFeedback (最近反馈快览)
├── EmptyState (无工单空状态)
└── LoadingState (加载中)
```

所有子组件在 `feedback/page.tsx` 内以私有函数实现，不额外拆文件。

## Data Flow

数据获取 (保持现有逻辑不变):

```
fetchTickets()
  ├── GET /api/tickets → all tickets
  ├── setTickets(all.filter(t => t.status === "waiting_feedback"))
  └── stats 由此派生:
      ├── pending = tickets.length
      ├── resolved = all.filter(t => t.status === "completed").length
      └── returned = all.filter(t => t.status === "doing" && t.satisfied === false).length
```

满意度计算:
```
satisfactionRate = resolved / (pending + resolved + returned) * 100
```

latestFeedback = `all.filter(t => t.status === "completed" && t.feedback).sort(by updatedAt desc)[0]`

反馈操作 (不变):
```
handleFeedback(ticketId, satisfied)
  ├── PATCH /api/tickets/[id] { status, satisfied, feedback? }
  ├── 刷新 fetchTickets()
  └── 更新 stats 和 latestFeedback
```

## State Management

本地状态 (useState):

| state | 类型 | 用途 |
|-------|------|------|
| `tickets` | `Ticket[]` | 待反馈工单列表 |
| `allTickets` | `Ticket[]` | 全部工单 (用于统计) |
| `acting` | `string \| null` | 正在操作的工单 ID |
| `errors` | `Record<string, string>` | 工单级别错误信息 |
| `feedbackTexts` | `Record<string, string>` | 工单级别反馈文字 |

派生数据 (memod):

| 数据 | 来源 |
|------|------|
| `stats.pending` | `tickets.length` |
| `stats.resolved` | `allTickets.filter(status=completed).length` |
| `stats.returned` | `allTickets.filter(status=doing & satisfied=false).length` |
| `satisfactionRate` | `resolved / (pending+resolved+returned)` |
| `latestFeedback` | `allTickets.sort(updatedAt desc).find(completed & feedback)` |

无外部状态库，无 Context，全部组件内 useState。
