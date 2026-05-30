# Change: Feedback Center 多角色接入

## Goal
Feedback Center 从仅住户可见扩展为维修员、调度员、物业管理员三个角色也可访问，各角色按自身权限看到不同视图。

## Scope

### 页面
- `/feedback-center` 同一路由，页面内按角色分流不同视图
- 住户：保持现有功能不变（提交反馈，确认已解决/未解决）
- 维修员：只看自己维修的工单评价（只读）
- 调度员：看自己分派的工单评价（只读），退回工单标注账单影响
- 物业管理员：看管理范围内的工单评价（只读），退回工单标注账单影响

### 入口
- `app-shell.tsx`：导航栏"反馈中心"对四个角色显示（`resident`, `technician`, `dispatcher`, `property_manager`）
- 各角色工作台页面头部增加快捷入口按钮

### 数据层
- 不新增字段，复用现有 `Ticket.satisfied`、`Ticket.feedback`、`Ticket.assignee`、`Ticket.assigneeId`

### 状态与 API
- 无新增流转规则，PATCH `/api/tickets/[id]` 不动

## Access Matrix

| 角色 | 可见工单范围 | 操作 |
|------|-------------|------|
| `resident` | `submitterId === userId`，`waiting_feedback` | 已解决/未解决 + 反馈 |
| `technician` | `assigneeId === userId`，`waiting_feedback`/`completed`/`doing`(已评价) | 只读 |
| `dispatcher` | 自己分派的（第一期用 `assigneeId` 近似） | 只读 |
| `property_manager` | 全部（第一期无范围字段，显示全部） | 只读 |

> 退回判定：`status === "doing" && satisfied === false`

## UI Design

### 统计卡片（所有角色共享）
- 待确认（`waiting_feedback`）— 黄色
- 已确认（`completed`）— 绿色
- 退回（`doing`, `satisfied: false`）— 红色

### 住户视图（不变）
卡片含输入框 + "已解决"/"未解决"按钮

### 维修员视图
卡片含满意度标签（已确认/待确认/需返修）+ 住户反馈文字，需返修工单红色左边框

### 调度员/物业管理员视图
卡片含满意度标签 + 住户/维修员姓名 + 反馈文字。退回工单底部显示账单标注：
> ⚠️ 账单标注：退回重做工单 — 原费用待重新核算，财务请勿按原金额确认

## Entry Points

| 位置 | 实现 |
|------|------|
| `app-shell.tsx` 导航栏 | 条件从 `role === "resident"` 改为白名单 `["resident", "technician", "dispatcher", "property_manager"]` |
| `technician-portal/page.tsx` 头部 | `<Link href="/feedback-center">查看维修评价 →</Link>` |
| `dispatch-center/page.tsx` 头部 | `<Link href="/feedback-center">查看反馈评价 →</Link>` |
| `property-manager/page.tsx` 头部 | `<Link href="/feedback-center">查看住户反馈 →</Link>` |

## Page Routing

`/feedback-center/page.tsx` 按角色分流：

```
useRequireAuth()           → 获取 role
  ├── "resident"           → 现有视图
  ├── "technician"         → 新视图（只读，维修员角度）
  ├── "dispatcher"         → 新视图（只读，+ 账单标注）
  └── "property_manager"   → 新视图（只读，+ 账单标注）
```

其他角色（`finance_staff`、未登录）重定向到各自首页或 `/login`。

## Out of Scope
- 财务人员不接入 Feedback Center
- 不打星评分
- 不连接 Finance Center（账单标注仅为页面内警告）
- 调度员"自己分派"和物业管理员"管理范围"精确筛选（第一期用近似方案）

## Acceptance Criteria
1. 导航栏"反馈中心"对 `resident`、`technician`、`dispatcher`、`property_manager` 可见
2. `technician-portal`、`dispatch-center`、`property-manager` 各页面头部有跳转按钮
3. 维修员看到自己维修的工单评价（只读），含满意度标签和反馈文字
4. 调度员看到工单评价（只读），退回工单底部有账单标注
5. 物业管理员看到工单评价（只读），退回工单底部有账单标注
6. 住户视角功能不受影响
7. 未登录跳转 `/login`，财务人员重定向到 `/finance-center`

## Design Notes
- 页面沿用 `"use client"` + `useRequireAuth` + `fetch`/`useState`
- 移除 `useRequireAuth("resident")` 角色参数，组件内自行判断 role 分流
- 统计卡片提取为共享组件，各视图复用
