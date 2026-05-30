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
