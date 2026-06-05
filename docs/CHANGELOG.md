# 开发记录

## 2026-05-30 登录系统改造

### 工作内容

#### 1. 登录页面重构
- 系统名称：智慧物业管理平台
- 用户名输入、密码输入、角色下拉框（5种角色）
- 登录后按角色跳转到对应工作台

#### 2. 5种角色体系
| 角色 | 用户名 | 密码 | 路由 |
|---|---|---|---|
| 住户 | zhangsan | 123456 | /resident |
| 物业管理员 | lisi | 123456 | /property-manager |
| 调度员 | wangwu | 123456 | /dispatch-center |
| 维修人员 | zhaoliu | 123456 | /technician-portal |
| 财务 | qianqi | 123456 | /finance-center |

#### 3. 注册功能
- 页面：/register
- API：/api/auth/register
- 支持用户名查重、角色选择

#### 4. AuthGuard 组件
- 一行代码接入登录保护
- 自动处理加载、未登录跳转、角色校验

#### 5. 路由统一
- /finance → /finance-center
- /dispatcher → /dispatch-center
- /technician → /technician-portal
- /feedback → /feedback-center

#### 6. Bug 修复
- 财务中心过滤条件从 `status=done` 改为 `waiting_feedback + completed`
- feedback-center 角色从 submitter 改为 resident
- vitest 配置兼容性修复

### 接入文档
- docs/AUTH_GUIDE.md：其他开发者接入指南
- AGENTS.md：AI 助手自动识别登录系统

### 仓库
- Gitee: https://gitee.com/asset-ai-hedge/work-1
- SSH 密钥已配置

---

## 2026-06-05 住户页 UX 优化

### 工作内容

#### 1. 工单状态分组折叠面板
- 4 个分组：待调度 / 维修中 / 待评价 / 已完成，每组分单独折叠
- 默认展开"待评价"和"维修中"，其余折叠

#### 2. 撤销报修功能
- `submitted` 状态工单新增"撤销报修"按钮，二次确认弹窗
- 撤销后状态变为 `cancelled`，API 新增 `submitted → cancelled` 转换权限
- `TicketStatus` 类型新增 `"cancelled"`

#### 3. 去评价按钮
- `waiting_feedback` 状态工单显示蓝色"去评价"按钮，跳转 `/feedback-center`

#### 4. Toast 反馈
- 提交报修：`toast.success("工单已提交，等待调度员分配")`
- 撤销成功：`toast.success("工单已撤销")`
- 撤销失败：`toast.error(错误信息)`

### 涉及文件
- `src/lib/types.ts`
- `src/lib/ticket-constants.ts`
- `src/app/api/tickets/[id]/route.ts`
- `src/app/resident/page.tsx`
- `src/__tests__/modules/resident-portal/submitter.test.tsx`

### 文档
- `openspec/changes/resident-portal/2026-06-05-ux-optimization.md`
