# Change: Resident Portal — 住户服务台

## Goal
为住户（resident）角色提供专属门户页面，允许住户提交物业报修请求并跟踪工单处理进度。增强报修表单为物业管理场景定制（房号、电话、问题类型），增强工单卡片显示维修相关信息。

## Scope
- 新增 `ProblemType` 类型（水管/漏水、电路/照明、门窗/锁具、电梯、空调/暖通、其他）
- User 模型增加可选字段 `room?`、`phone?`
- Ticket 模型增加可选字段 `room?`、`phone?`、`problemType?`
- 新增 `PROBLEM_TYPE_LABELS` 常量
- 新增 `ResidentTicketForm` 组件：住户报修专属表单（房号、电话、问题类型、描述、优先级）
- 升级 `ResidentPage`：使用专属报修表单替代通用 TicketForm
- 升级 `TicketCard`：条件显示问题类型标签（紫色）和房号
- API `/api/tickets` POST 支持 room/phone/problemType 字段
- OpenSpec proposal 文档

## Out of Scope
- 住户反馈评价（属于 feedback-center 模块）
- 住户数据统计/报表
- 数据库接入

## Acceptance Criteria
- [ ] 住户可填写房号、电话、问题类型、描述、优先级并提交报修
- [ ] 提交后在"我的工单"列表中可见新工单
- [ ] 工单卡片显示问题类型标签（紫色）和房号
- [ ] 现有角色功能不受影响

## Design Notes
- 保留远程已有的角色体系（resident/property_manager/dispatcher/technician/finance_staff）
- 所有新增字段为可选（optional），不影响现有数据兼容
- title 自动生成：`问题类型 - 房号`

## Tasks
- [x] types.ts 新增 ProblemType、User 加 room/phone、Ticket 加 room/phone/problemType
- [x] constants.ts 新增 PROBLEM_TYPE_LABELS
- [x] 新建 resident-ticket-form.tsx 住户报修表单
- [x] 升级 resident/page.tsx 使用专属表单
- [x] ticket-card.tsx 条件显示问题类型和房号
- [x] API tickets POST 支持 room/phone/problemType
- [x] OpenSpec proposal 文档
