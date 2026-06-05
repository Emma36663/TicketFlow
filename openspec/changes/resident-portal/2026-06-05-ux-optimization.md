# Change: 住户页 UX 优化 — 状态分组 + 撤销报修

**日期**: 2026-06-05
**依赖**: Task 1 (Toast 组件)
**负责人**: resident-agent

## 背景

住户页当前所有工单混在一起展示，无法一眼区分哪些需要操作、哪些已完成。同时缺少撤销提交工单的能力。

## 改动内容

### 1. 工单状态分组折叠面板
- 新增 4 个分组：待调度 / 维修中 / 待评价 / 已完成
- 每个分组可折叠/展开
- 默认展开"待评价"和"维修中"，其余折叠（按高管要求）

### 2. 撤销报修功能
- `submitted` 状态工单新增"撤销报修"按钮
- 撤销前弹二次确认："确认撤销此工单？"
- 撤销后工单状态变为 `cancelled`，从列表中消失
- 撤销成功 toast: `toast.success("工单已撤销")`
- 撤销失败 toast: `toast.error(错误信息)`

### 3. 去评价按钮
- `waiting_feedback` 状态工单显示醒目的"去评价"按钮（蓝色，带箭头图标）
- 点击跳转到 `/feedback-center`

### 4. 提交反馈 toast
- 提交报修成功后 toast: `toast.success("工单已提交，等待调度员分配")`

## 涉及文件

| 文件 | 改动 |
|------|------|
| `src/lib/types.ts` | `TicketStatus` 新增 `"cancelled"` |
| `src/lib/ticket-constants.ts` | 新增 `cancelled` 的 LABEL、COLORS、OPTIONS 条目 |
| `src/app/api/tickets/[id]/route.ts` | resident 的 `VALID_TRANSITIONS` 允许 `submitted → cancelled` |
| `src/app/resident/page.tsx` | 状态分组折叠面板、撤销按钮、去评价按钮、toast 集成 |
| `src/__tests__/modules/resident-portal/submitter.test.tsx` | 适配折叠面板默认状态（点击展开后再断言） |

## 验收结果

- [x] 工单按 4 个状态分组显示，可折叠展开
- [x] `submitted` 工单有撤销按钮，撤销后状态变更且 toast 提示
- [x] `waiting_feedback` 工单有"去评价"按钮
- [x] 提交报修后有 toast 反馈
- [x] TypeScript 编译无新增错误
- [x] 单元测试 3/3 通过
- [x] 默认展开"待评价"和"维修中"，其余折叠

---

## 2026-06-05 时间线

| 时间 | 事件 |
|------|------|
| 上午 | 高管审查 UX Improvement Plan，确认住民页任务范围 |
| 中午 | 高管在 conversation-log 下达部署指令，分配给 resident-agent |
| 下午 | resident-agent 完成代码实现，包括：状态分组折叠面板、撤销按钮、去评价按钮、Toast 反馈 |
| 下午 | 适配已有测试，3/3 测试通过 |
| 傍晚 | 高管验收通过，标记任务完成 |
