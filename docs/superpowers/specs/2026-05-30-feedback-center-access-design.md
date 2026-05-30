# Change: Feedback Center 多角色接入

## Goal
Feedback Center 从仅住户可见扩展为维修员、调度员、物业管理员三个角色也可访问，各自看到自己的工单评价，角色功能对比如下。

## Scope

### 页面
- `/feedback-center` 页面根据当前用户角色显示不同视图（同一路由，按角色分流）
- 住户：保持现有功能不变（提交反馈，确认已解决/未解决）
- 维修员：查看自己维修的工单评价（只读）
- 调度员：查看自己分派的工单评价（只读），退回工单标注账单影响
- 物业管理员：查看自己管理范围内的工单评价（只读），退回工单标注账单影响

### 入口
- `app-shell.tsx`：导航栏"反馈中心"链接对所有可访问角色显示（`resident`, `technician`, `dispatcher`, `property_manager`）
- 各角色工作台页面头部增加"反馈中心"快捷入口按钮（作为页面内入口，方便直接查看评价）

### 数据层
- 不新增字段，复用现有 `Ticket` 字段：`satisfied`、`feedback`、`assignee`、`assigneeId`、`submitter`、`submitterId`

### 状态流转
- 无新增流转规则，API 保持不变

## Access Matrix

| 角色 | 可见工单范围 | 操作 | 退回标注 |
|------|-------------|------|---------|
| `resident` (住户) | `submitterId === userId`，状态 `waiting_feedback` | 已解决/未解决 + 填写反馈 | — |
| `technician` (维修员) | `assigneeId === userId`，状态 `waiting_feedback \| completed \| doing` (satisfied 已设置) | 只读 | — |
| `dispatcher` (调度员) | 自己分派的工单，状态 `waiting_feedback \| completed \| doing` (satisfied 已设置) | 只读 | 退回工单标注账单 |
| `property_manager` (物业管理员) | 管理范围内的工单，状态 `waiting_feedback \| completed \| doing` (satisfied 已设置) | 只读 | 退回工单标注账单 |

> **退回判定：** `status === "doing" && satisfied === false` → 视为"退回重做"
> **调度员"自己分派"判定：** dispatch 操作记录在工单上（当前无字段），第一期用 `assigneeId` 近似（即分派给谁 = 谁被指派）
> **物业管理员"管理范围"：** 当前无范围字段，第一期显示全部工单评价

## UI Design

### 统计卡片（所有角色的同一位置）
- 待确认（`waiting_feedback`）— 黄色
- 已确认/满意（`completed`, `satisfied: true`）— 绿色
- 退回重做（`doing`, `satisfied: false`）— 红色

### 住户视图（不变）
- 统计卡片 + 待评价工单列表
- 每张工单卡片：输入框（反馈文字）+ "已解决"/"未解决"按钮

### 维修员视图
- 统计卡片 + 评价工单列表
- 每张工单卡片：
  - 满意度状态标签（已确认/待确认/需返修）
  - 住户反馈文字（有反馈时显示引用块，无反馈时显示"住户尚未提交反馈"）
  - 需返修的工单左边框红色高亮

### 调度员/物业管理员视图
- 统计卡片 + 评价工单列表
- 每张工单卡片：
  - 满意度状态标签，附加住户姓名和维修员姓名
  - 住户反馈文字
  - **退回工单额外显示：**
    - 左边框红色高亮
    - 底部橙色账单标注框：
      > ⚠️ 账单标注：退回重做工单 — 原费用待重新核算，财务请勿按原金额确认

## Entry Points

### 导航栏 (`app-shell.tsx`)
```tsx
{["resident", "technician", "dispatcher", "property_manager"].includes(user.role) && (
  <Link href="/feedback-center" className={...}>反馈中心</Link>
)}
```
条件从 `user.role === "resident"` 扩展为角色白名单。

### 各角色工作台页面内入口

| 页面 | 位置 | 实现 |
|------|------|------|
| `technician-portal/page.tsx` | 页面头部标题右侧 | `<Link href="/feedback-center">查看维修评价 →</Link>` |
| `dispatch-center/page.tsx` | 页面头部标题右侧 | `<Link href="/feedback-center">查看反馈评价 →</Link>` |
| `property-manager/page.tsx` | 页面头部标题右侧 | `<Link href="/feedback-center">查看住户反馈 →</Link>` |

## Page Routing

`/feedback-center/page.tsx` 按角色分流：

```
useRequireAuth()           → 获取当前用户角色
  ├── role === "resident"        → ResidentFeedbackView（现有逻辑）
  ├── role === "technician"      → TechnicianFeedbackView
  ├── role === "dispatcher"      → DispatcherFeedbackView
  └── role === "property_manager"→ ManagerFeedbackView
```

各视图在同一个文件内以组件函数实现，共享统计卡片布局，区别仅在工单筛选条件和卡片内容。

## Out of Scope
- 不打星评分
- 不连接 Finance Center（账单标注仅为页面内警告提示）
- 财务人员不接入 Feedback Center
- 调度员"自己分派"和物业管理员"管理范围"的精确筛选逻辑（第一期用近似方案）

## Acceptance Criteria
1. 导航栏"反馈中心"链接对 `resident`、`technician`、`dispatcher`、`property_manager` 角色可见
2. `technician-portal`、`dispatch-center`、`property-manager` 各页面头部均有跳转按钮
3. 维修员在 Feedback Center 看到自己维修的工单评价（只读），含满意度标签和反馈文字
4. 调度员在 Feedback Center 看到工单评价（只读），退回工单有账单标注
5. 物业管理员在 Feedback Center 看到工单评价（只读），退回工单有账单标注
6. 住户视角功能不受影响（提交反馈操作正常）
7. 未登录用户访问 `/feedback-center` 跳转到 `/login`
8. 财务人员访问 `/feedback-center` 重定向到 `/finance-center`

## Design Notes
- 页面沿用现有模式：`"use client"` + `useRequireAuth` + `fetch`/`useState`
- 移除 `useRequireAuth("resident")` 中的角色参数，改为自行判断角色分流
- 不回退后使用 `AuthGuard` wrapper — 按角色分流的逻辑在组件内更可控
- 统计卡片组件可提取为共享 `StatsBar`，各视图复用
- 财务管理员的 `property-manager/page.tsx` 目前是占位页面，入口按钮可作为第一个功能元素
