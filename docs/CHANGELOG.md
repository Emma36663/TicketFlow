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

---

## 2026-06-06 全项目审查与优化

### 1. Cross-Context Review（4 视角审查）
- 正确性 / 安全性 / 性能 / 可维护性 四维度审查
- 发现 72 个问题（18 critical / 19 high / 21 medium / 14 low）
- 输出 `docs/TASK_ALLOCATION.md` 按 8 个模块分配修复任务

### 2. 登录系统安全加固（#0 P0/P1 修复）
- UUID session token 替代数字 ID（防伪造）
- 提取 `getSessionUser()` 统一认证函数，重构 7 个 API
- Cookie 添加 secure + sameSite strict
- 登录速率限制（5次失败锁定15分钟）
- 注册密码策略 4→8 字符 + 字母数字复杂度
- 删除重复角色常量、移除 dead `done` 状态
- STATUS_OPTIONS / PRIORITY_OPTIONS 动态生成
- 导航栏 DOM 修复（移除空占位 div）
- 新建 `src/lib/auth-utils.ts`

### 3. 登录注册体验优化
- **注册**：确认密码、身份标签、联系电话
- **登录**：移除角色下拉框，一个账户对应一个身份
- OpenSpec change 拆分为 3 个阶段文件（`register-login/`）

### 4. 个人信息页
- 新建 `/profile` 通用路由（所有角色可访问）
- 新建 `UserProfile` 共用组件
- 导航栏添加"个人信息"入口
- 住户显示楼栋/房号字段，其他角色显示通用字段

### 5. 测试体系建设
- 修复全部 15→16 个测试文件（移除 vitest 导入冲突）
- 升级 @testing-library/jest-dom 兼容 vitest 4.x
- 修复 Vite 缓存导致的 jest-dom matchers 加载失败
- 16 文件 / 124 条测试全部通过
- 新建 `docs/TEST_REPORT.md`（测试资产报告）
- 新建 `docs/TEST_GUIDE.md`（测试指南）

### 6. 多次团队合并
- 合并技师门户重写（Tab + 照片上传 + 材料领用）
- 合并仓库管理模块（物料 CRUD + 出入库）
- 合并住户资料页、楼栋类型等
- 修复合并后残留的 `done` 状态引用

### 7. README 重写
- 更新为当前项目状态（6 角色、完整路由、架构图）
- 开发规范代码示例、文档索引导航

### 涉及文件（本日新增/修改 50+ 个文件）
- `src/lib/auth-utils.ts` — 新建
- `src/components/feedback-card.tsx` — 新建
- `src/components/user-profile.tsx` — 新建
- `src/app/profile/page.tsx` — 新建
- `docs/TEST_REPORT.md` — 新建
- `docs/TEST_GUIDE.md` — 新建
- `docs/TASK_ALLOCATION.md` — 新建
- `README.md` — 重写
- `openspec/changes/register-login/` — 3 个提案文件
- 多个 API 路由重构 + 测试修复
