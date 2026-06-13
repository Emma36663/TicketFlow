# 任务分配表

> 基于 Cross-Context Review 审查结果，按 OpenSpec 模块分工分配修复任务。
> 审查日期：2026-06-06 | 总计 72 个问题（18 critical / 19 high / 21 medium / 14 low）

---

## #0 — 登录系统 / 共享基础设施（sjc）

| 优先级 | 任务 | 涉及文件 |
|---|---|---|
| **P0** | Cookie 改用随机 UUID token，防止伪造 | `src/app/api/auth/route.ts` |
| **P0** | 提取 `getSessionUser()` 公共函数，消除 7 个 API 中的重复认证代码 | `src/lib/auth-utils.ts`（新建） |
| **P0** | 删除 `ticket-constants.ts` 中重复的 ROLE_LABELS/ROLE_ROUTES，统一从 `role-config.ts` 导入 | `src/lib/ticket-constants.ts` |
| **P0** | 登录/注册页的 ROLES 数组统一从 `role-config.ts` 动态生成 | `src/app/login/page.tsx`, `src/app/register/page.tsx` |
| **P0** | 修复 AuthGuard 中不可达的死代码 | `src/components/auth-guard.tsx` |
| **P1** | 修复导航栏 DOM 结构（空占位 div + 重复 ID），使用 Portal 或重构 | `src/app/layout.tsx`, `src/components/app-shell.tsx` |
| **P1** | Cookie 添加 `secure: true`，`sameSite` 升级为 `strict` | `src/app/api/auth/route.ts` |
| **P1** | 注册密码最低长度从 4 提升到 8 字符 | `src/app/api/auth/register/route.ts` |
| **P1** | 登录添加速率限制（5次失败锁定 15 分钟） | `src/app/api/auth/route.ts` |
| **P1** | `constants.ts` 统一导出所有常量模块，作为唯一入口 | `src/lib/constants.ts` |
| **P2** | 数据层添加内存缓存层 | `src/lib/ticket-data.ts`, `user-data.ts`, `asset-data.ts` |
| **P2** | 三个数据文件提取公共 `createJsonStore<T>()` 辅助函数 | `src/lib/json-store.ts`（新建） |
| **P2** | `ticket-center` 改为使用 AuthGuard | `src/app/ticket-center/page.tsx` |
| **P2** | `/api/users/completers` 添加认证检查 | `src/app/api/users/completers/route.ts` |
| **P2** | `tickets/[id]` GET 添加基于角色的权限校验 | `src/app/api/tickets/[id]/route.ts` |
| **P3** | 目录结构重组：`lib/types/`、`lib/constants/`、`lib/data/` | `src/lib/` |

---

## #1 — Dashboard（物业管理员）

| 优先级 | 任务 | 涉及文件 |
|---|---|---|
| **P2** | 创建 Dashboard 页面，接入 AuthGuard | `src/app/dashboard/page.tsx`（新建） |

---

## #2 — Resident Portal（住户）

| 优先级 | 任务 | 涉及文件 |
|---|---|---|
| **P1** | 合并 `ticket-form.tsx` 和 `resident-ticket-form.tsx` 重复代码（约 70% 重复） | `src/components/` |
| **P2** | 创建 My Tickets 页面 | `src/app/resident/my-tickets/` |

---

## #3 — Ticket Center（物业管理员 / 调度员）

| 优先级 | 任务 | 涉及文件 |
|---|---|---|
| **P0** | 修复测试文件导入路径（`@/app/dispatcher` → `@/app/dispatch-center`） | `src/__tests__/modules/ticket-center/` |
| **P1** | 改为使用 AuthGuard（当前为手动 `useSession` + `router.replace`） | `src/app/ticket-center/page.tsx` |
| **P1** | `filteredTickets` 过滤逻辑加 `useMemo` | `src/app/ticket-center/page.tsx` |
| **P2** | ticket-detail-dialog 硬编码 `/dispatch-center` 改为基于角色动态生成 | `src/components/ticket-detail-dialog.tsx` |
| **P2** | NAV_LINKS 改为从 `ROLE_ROUTES` 动态生成 | `src/app/ticket-center/page.tsx` |

---

## #4 — Dispatch Center（调度员）

| 优先级 | 任务 | 涉及文件 |
|---|---|---|
| **P0** | 修复测试：导入路径 + 断言文本（`调度者`→`调度员`） | `src/__tests__/modules/dispatch-center/` |
| **P1** | 调度表单改为 `Record<id, {priority,assigneeId,dueDate}>`，避免卡片全量重渲染 | `src/app/dispatch-center/page.tsx` |
| **P1** | 数据变更后改为乐观本地更新，不再 `fetchTickets()` 全量拉取 | `src/app/dispatch-center/page.tsx` |

---

## #5 — Technician Portal（维修人员）

| 优先级 | 任务 | 涉及文件 |
|---|---|---|
| **P0** | 修复测试：导入路径 + 断言文本（`开始处理`→`开始维修`） | `src/__tests__/modules/technician-portal/` |
| **P1** | 修复 `paymentStatus: 'unpaid'` 逻辑：仅首次设置时包含，避免 API 403 | `src/app/technician-portal/page.tsx` |
| **P1** | 数据变更后改为乐观本地更新 | `src/app/technician-portal/page.tsx` |

---

## #6 — Feedback Center（住户）

| 优先级 | 任务 | 涉及文件 |
|---|---|---|
| **P0** | FeedbackCard 提取为独立组件 `src/components/feedback-card.tsx` | `src/app/feedback-center/page.tsx` |
| **P0** | 修复测试文件角色值（`submitter` → `resident`） | `src/__tests__/modules/feedback-center/` |
| **P1** | 统计指标（pending/resolved/returned/satisfactionRate）用 `useMemo` + 单次 `reduce` | `src/app/feedback-center/page.tsx` |

---

## #7 — Finance Center（财务）

| 优先级 | 任务 | 涉及文件 |
|---|---|---|
| **P0** | 修复测试：工单状态从 `done` 改为 `waiting_feedback` 或 `completed` | `src/__tests__/modules/finance-center/` |
| **P1** | 数据变更后改为乐观本地更新 | `src/app/finance-center/page.tsx` |
| **P2** | 财务报表筛选条件与工单实际状态对齐 | `src/app/finance-center/page.tsx` |

---

## #8 — Asset Management（物业管理员）


| 优先级 | 任务 | 涉及文件 |
|---|---|---|
| **P1** | `/api/assets/[id]` GET 添加角色限制，与集合接口保持一致 | `src/app/api/assets/[id]/route.ts` |
| **P1** | 客户端过滤改为服务端过滤（将 `?type=` 和 `?status=` 参数传给 fetch） | `src/app/asset-management/page.tsx` |

---

## 全局修复（共享数据模型，所有模块依赖）

| 优先级 | 任务 | 涉及文件 |
|---|---|---|
| **P0** | 从 TicketStatus 类型中移除 `done`，消除死状态（与 `completed` 重名） | `src/lib/types.ts`, `ticket-constants.ts`, `tickets/[id]/route.ts` |
| **P0** | `STATUS_OPTIONS` 从 `STATUS_LABELS` 动态生成，消除手动重复 | `src/lib/ticket-constants.ts` |
| **P0** | `PRIORITY_OPTIONS` 从 `PRIORITY_LABELS` 动态生成 | `src/lib/ticket-constants.ts` |
| **P1** | `VALID_TRANSITIONS` 移至 `ticket-constants.ts`，与资产流转规则保持一致 | `src/app/api/tickets/[id]/route.ts` → `src/lib/ticket-constants.ts` |
| **P2** | 创建共享组件 `<LoadingSpinner />` 和 `<ErrorAlert />`，消除 6+ 页面中的重复 | `src/components/` |

---

## 优先级说明

| 级别 | 含义 | 时间 |
|---|---|---|
| **P0** | 安全漏洞 / 测试全坏 / 构建失败 | 立即 |
| **P1** | 性能 / 可维护性 / 安全加固 | 本周 |
| **P2** | 代码质量 / 架构优化 | 本月 |
| **P3** | 目录重组 / 命名规范 | 下月 |

---

> 分配日期：2026-06-06 | 审查工具：Cross-Context Review (4 agents)
