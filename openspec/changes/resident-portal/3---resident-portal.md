# Change: Resident Portal — 住户服务台

## Goal
为住户（resident）角色提供专属门户页面，允许住户提交物业报修请求、跟踪工单处理进度、管理个人信息。

## Scope
- 报修表单：楼栋选择（1栋/2栋/3栋）+ 房号 + 联系电话 + 附件上传（图片/文档/视频等）
- 附件上传：支持多文件选择，显示文件名和大小，可删除
- 删除字段：问题类型、优先级、到期日期（简化住户体验）
- 提交后自动跳转到"我的工单"页面
- 工单卡片：显示楼栋+房号、附件数量图标
- 我的工单页面：按状态分组（待调度/维修中/待评价/已完成），支持撤销和跳转评价
- 个人信息页面：可修改显示名称、联系电话、楼栋、房号

## Out of Scope
- 住户反馈评价功能（属于 feedback-center 模块）
- 文件物理上传到服务器（当前仅存储文件元数据）
- 数据库接入（Phase 1 使用 JSON 文件）

## Acceptance Criteria
- [x] 住户可选择楼栋（1栋/2栋/3栋）并填写房号
- [x] 住户可上传多个附件，查看文件列表，删除文件
- [x] 问题类型、优先级、到期日期不在报修表单中显示
- [x] 提交报修后自动跳转到"我的工单"页面
- [x] 工单卡片显示楼栋+房号信息
- [x] 工单卡片显示附件数量图标
- [x] 住户可在个人信息页修改姓名、电话、楼栋、房号
- [x] 所有 4 个测试用例通过

## Design Notes
- 附件当前存储在工单元数据中（name/type/size），实际文件上传需接入存储服务
- 地址使用 building-type（building-1/building-2/building-3）存储，通过 BUILDING_LABELS 映射中文名
- TicketForm 支持 showPriority/showDueDate/showTitle 属性控制字段显示
- 个人信息通过 PATCH /api/auth/me 端点更新，客户端同步更新 session

## Tasks
- [x] types.ts: 新增 Attachment 类型、BuildingType、address 字段
- [x] ticket-constants.ts: 新增 BUILDING_LABELS
- [x] ticket-form.tsx: 新增 showPriority/showDueDate/showTitle 属性
- [x] resident/page.tsx: 地址选择 + 附件上传 + 删除问题类型/优先级/到期日期 + 提交跳转
- [x] resident/my-tickets/page.tsx: 修复 TICKET_GROUPS
- [x] ticket-card.tsx: 显示楼栋房号 + 附件数量
- [x] api/auth/me/route.ts: 新增 PATCH 处理器（资料更新）
- [x] api/auth/route.ts: 接口增加 address 字段
- [x] api/tickets/route.ts: 支持 attachments/address 字段
- [x] user-data.ts: 新增 updateUser 函数，seed 数据增加 address
- [x] session-provider.tsx: SessionUser 增加 address 字段
- [x] data/users.json: 住户增加 address/room/phone 数据
- [x] resident/profile/page.tsx: 新建个人信息页面
- [x] OpenSpec proposal 文档
