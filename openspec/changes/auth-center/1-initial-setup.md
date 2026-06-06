# Change: 登录认证系统初始搭建

**Owner:** #0 (sjc)  
**Date:** 2026-05-30  
**Status:** completed

---

## Goal

从零搭建完整的登录认证系统，支持 5 种角色，提供注册功能和通用 AuthGuard 组件，统一全项目路由命名。

## Scope

1. 登录页面：系统名称、用户名、密码、角色下拉框（5种）、登录按钮
2. 5 种角色体系：住户 / 物业管理员 / 调度员 / 维修人员 / 财务
3. 注册页面：用户名、密码、昵称、角色选择
4. AuthGuard 通用组件：一行代码接入登录保护
5. 各角色工作台页面
6. 路由统一为团队命名规范

## Out of Scope

- 密码加密（Phase 1 明文）
- Session 安全（Phase 1 用数字 ID）
- 速率限制
- 密码强度校验

---

## Acceptance Criteria

- [x] 登录页显示系统名称"智慧物业管理平台"
- [x] 用户名、密码、角色下拉框正常渲染
- [x] 5 种角色分别登录成功并跳转到对应工作台
- [x] 角色不匹配时返回错误提示
- [x] 注册页可正常注册新用户
- [x] 注册后跳转登录页显示"注册成功"提示
- [x] AuthGuard 组件可被任意页面引用接入登录保护
- [x] 路由统一为团队规范（-center / -portal）
- [x] 编译通过

---

## 详细改动

### 1. 类型定义 `src/lib/types.ts`

```diff
- export type UserRole = "submitter" | "dispatcher" | "completer";
+ export type UserRole =
+   | "resident"
+   | "property_manager"
+   | "dispatcher"
+   | "technician"
+   | "finance_staff";
```

### 2. 登录页 `src/app/login/page.tsx`

- 系统标题："智慧物业管理平台"
- 角色下拉框：住户 / 物业管理员 / 调度员 / 维修人员 / 财务
- 发送 `{ username, password, role }` 给 API
- 登录成功按角色跳转
- "还没有账号？去注册" 链接
- 测试账号提示区（5 个角色）

### 3. 注册页 `src/app/register/page.tsx`

- 用户名、密码、昵称、角色选择
- 注册成功跳回登录页带 `?registered=1` 参数

### 4. 认证 API `src/app/api/auth/route.ts`

- POST：校验 `username + password + role`，设置 `tf_session` cookie
- DELETE：清除 cookie 登出

### 5. 注册 API `src/app/api/auth/register/route.ts`

- POST：校验用户名唯一、密码≥4字符、角色有效性
- 通过 `createUser()` 写入 users.json

### 6. AuthGuard 组件 `src/components/auth-guard.tsx`

- 支持 `role` prop 限制角色
- 支持 `loadingFallback` 自定义加载状态
- 支持 render prop 传入 user 对象
- 自动处理未登录重定向和角色不匹配重定向

### 7. 5 个角色工作台页面

| 路由 | 角色 | 页面 |
|---|---|---|
| `/resident` | 住户 | 提交工单 + 查看我的工单 |
| `/property-manager` | 物业管理员 | 仪表盘（统计 + 近期工单） |
| `/dispatch-center` | 调度员 | 待调度工单 + 指派维修人员 |
| `/technician-portal` | 维修人员 | 我的任务 + 开始维修/标记完成 |
| `/finance-center` | 财务 | 费用报告 + 支付管理 |

### 8. 路由统一

| 旧路由 | 新路由 |
|---|---|
| `/finance` | `/finance-center` |
| `/dispatcher` | `/dispatch-center` |
| `/technician` | `/technician-portal` |
| `/feedback` | `/feedback-center` |

### 9. 角色常量 `src/lib/role-config.ts`

- `ROLE_LABELS`: 角色中文名称映射
- `ROLE_ROUTES`: 角色到路由的映射
- `TEST_USERNAMES`: 测试账号用户名字典
- `ROLES_OPTIONS`: 下拉框选项数组

### 10. Session Provider `src/components/session-provider.tsx`

- `SessionProvider`：包裹整个应用，管理登录状态
- `useSession()`：获取当前用户和登出函数
- `useRequireAuth(role?)`：页面级角色守卫，自动重定向

---

## 涉及文件清单

| 文件 | 改动类型 | 说明 |
|---|---|---|
| `src/lib/types.ts` | 修改 | 5 种角色类型 |
| `src/lib/constants.ts` | 修改 | 角色标签 + 路由常量 |
| `src/lib/role-config.ts` | 新增 | 集中管理角色配置 |
| `src/lib/user-data.ts` | 修改 | 5 个种子用户 + createUser |
| `src/lib/data.ts` | 修改 | 更新 seed 数据引用 |
| `data/users.json` | 修改 | 5 个测试账号 |
| `data/tickets.json` | 删除 | 重新播种 |
| `src/app/login/page.tsx` | 重写 | 5 角色登录 |
| `src/app/register/page.tsx` | 新增 | 注册页 |
| `src/app/page.tsx` | 修改 | 5 角色路由跳转 |
| `src/app/layout.tsx` | 修改 | 系统名称 |
| `src/app/api/auth/route.ts` | 修改 | 增加 role 验证 |
| `src/app/api/auth/register/route.ts` | 新增 | 注册 API |
| `src/app/api/tickets/route.ts` | 修改 | 角色名更新 |
| `src/app/api/tickets/[id]/route.ts` | 修改 | 角色名更新 |
| `src/app/api/users/completers/route.ts` | 修改 | 查询 technician |
| `src/components/auth-guard.tsx` | 新增 | 通用登录守卫 |
| `src/components/app-shell.tsx` | 修改 | 5 角色导航 |
| `src/components/session-provider.tsx` | 修改 | 5 角色路由 |
| `src/app/resident/page.tsx` | 新增 | 住户工作台 |
| `src/app/property-manager/page.tsx` | 新增 | 物业管理 |
| `src/app/dispatch-center/page.tsx` | 重命名 | 调度中心 |
| `src/app/technician-portal/page.tsx` | 重命名 | 维修门户 |
| `src/app/finance-center/page.tsx` | 重命名 | 财务中心 |
| `docs/AUTH_GUIDE.md` | 新增 | 登录接入文档 |
| `AGENTS.md` | 修改 | AI 助手自动识别 |

---

## Tasks

- [x] 改造 types.ts 为 5 种角色
- [x] 创建 role-config.ts 集中管理角色配置
- [x] 更新 user-data.ts 和 users.json 种子数据
- [x] 重写登录页（系统名称 + 角色下拉框 + 注册入口）
- [x] 创建注册页和注册 API
- [x] 创建 AuthGuard 组件
- [x] 创建 5 个角色工作台页面
- [x] 路由统一为团队命名规范
- [x] 更新所有路由映射（session-provider, app-shell, 首页）
- [x] 编写 AUTH_GUIDE.md 接入文档
- [x] 更新 AGENTS.md
- [x] 编译通过
- [x] 推送到 Gitee
