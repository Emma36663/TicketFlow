# Change: Feedback Center 验收评价

## Goal
维修员完成维修后，住户可以确认维修结果并填写反馈。确认已解决则工单完成，未解决则退回维修员重做。

## Scope

### 数据层
- `TicketStatus` 新增 `"waiting_feedback"` 和 `"completed"`
- `Ticket` 接口新增 `satisfied?: boolean` 和 `feedback?: string`

### 状态流转
- Completer: `doing` → `waiting_feedback`（替代原来 `doing` → `done`）
- Submitter: `waiting_feedback` → `completed`（已解决）
- Submitter: `waiting_feedback` → `doing`（未解决，退回）

### API
- PATCH `/api/tickets/[id]` 支持 submitter 的 `waiting_feedback` → `completed`/`doing` 转换
- 转换时同步更新 ticket 的 `satisfied` 和 `feedback` 字段

### 页面
- `/feedback` — submitter 角色，展示 `waiting_feedback` 状态的工单
- 每张工单：标题、维修员、完成时间、"已解决"/"未解决"按钮、选填反馈文字

## Out of Scope
- 不打星评分
- 不连接 Finance Center
- 不修改 submitter 主页面

## Acceptance Criteria
1. 维修员在 completer 页面完成工单后，工单进入 `waiting_feedback` 状态
2. 住户在 Feedback Center 页面看到待确认的工单
3. 点击"已解决"→ 工单变为 `completed`，`satisfied` 设为 true
4. 点击"未解决"→ 工单退回 `doing`，`satisfied` 设为 false，维修员可重新处理
5. 反馈文字为选填，点击按钮时一并提交
6. 无待确认工单时显示空状态

## Design Notes
- 页面沿用现有模式：`"use client"` + `useRequireAuth("submitter")` + `fetch`/`useState`
- 工单卡片可复用现有 `TicketCard` 组件
- 保持和 completer 页面的 `doing→done` 转换兼容（completer 页面也需改为 `doing→waiting_feedback`）

## Tasks
- [ ] 1. 更新 `src/lib/types.ts`：加状态、加 ticket 字段
- [ ] 2. 更新 `src/lib/constants.ts`：加新状态标签和颜色
- [ ] 3. 更新 `src/app/api/tickets/[id]/route.ts`：加状态转换规则
- [ ] 4. 更新 `src/app/completer/page.tsx`：完工改为 `waiting_feedback`
- [ ] 5. 新建 `src/app/feedback/page.tsx`：Feedback Center 页面
- [ ] 6. 更新 `data/tickets.json` 测试数据（可选）
