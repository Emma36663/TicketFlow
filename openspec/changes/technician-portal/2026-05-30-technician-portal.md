# Change: Technician Portal — 初始实现

## Goal
实现 Technician Portal 的基础功能，使技工能查看被指派的工单、开始/完成修理、记录材料与人工费用，并确保调度端能够指派技工完成工单。

## Scope
- 技工列表页：展示 `dispatched` / `doing` 状态的工单（`src/app/technician/page.tsx`）
- 工单详情页：展示工单详情并显示/编辑材料与人工费用（`src/app/technician/[id]/page.tsx`）
- 技工操作：开始修理/完成修理（`src/components/technician-actions.tsx`）
- 详情操作：保存费用并标记完成（`src/components/technician-detail-actions.tsx`）
- 数据模型扩展：为 `Ticket` 增加 `materialCost` 与 `laborCost` 字段，并在种子数据中添加默认值（`src/lib/types.ts`, `src/lib/data.ts`）
- Dispatcher 界面：确认指派功能已存在（`src/app/dispatcher/page.tsx`）并与上面 API 协同工作

## Out of Scope
- 引入数据库或真实持久化（Phase-1 使用本地 `data/*.json` mock）
- 复杂权限管理与通知系统

## Acceptance Criteria
- [ ] 技工可以在 `Technician Portal` 页面看到被指派的工单列表
- [ ] 技工可以将工单状态从 `dispatched` 切换到 `doing`，再切换到 `done`
- [ ] 技工可以在详情页填写并保存 `materialCost` 与 `laborCost`
- [ ] Dispatcher 能在调度界面指派完成者并设置到期日与优先级
- [ ] 变更文件已记录在 `openspec/changes/technician-portal/2026-05-30-technician-portal.md`

## Design Notes
- 基于现有的文件系统 mock 数据（`data/tickets.json`）实现，API 路由在 `src/app/api/tickets`，逻辑验证由后端路由 `PATCH /api/tickets/:id` 完成。
- 前端使用现有 `TicketCard` 组件以保持一致的 UI 风格。
- 费用字段为可选数字，前端以 0 作为默认展示值。

## Tasks
- [x] 添加 Technician 列表页 `src/app/technician/page.tsx`
- [x] 添加 Technician 列表操作组件 `src/components/technician-actions.tsx`
- [x] 扩展类型与数据 `src/lib/types.ts`, `src/lib/data.ts`
- [x] 添加工单详情页 `src/app/technician/[id]/page.tsx`
- [x] 添加详情操作组件 `src/components/technician-detail-actions.tsx`
- [x] 验证 Dispatcher 指派界面 `src/app/dispatcher/page.tsx`
- [x] 写入本次 Change 提案文件（本文件）

## Files Changed
- src/app/technician/page.tsx (新增)
- src/components/technician-actions.tsx (新增)
- src/lib/types.ts (修改)
- src/lib/data.ts (修改)
- src/app/technician/[id]/page.tsx (新增)
- src/components/technician-detail-actions.tsx (新增)

## How to Test
1. 启动开发服务器：
```bash
npm install
npm run dev
```
2. 以 `dispatcher` 创建并指派工单，或直接修改 `data/tickets.json` 测试不同状态。
3. 以技工登录（session cookie `tf_session=3`）验证列表、开始/完成操作与费用保存。

## Notes
- 若需将变更提交到远程仓库，请运行 `git add` / `git commit` 并打开 Pull Request；需要我代为生成 commit 信息和 PR 吗？
