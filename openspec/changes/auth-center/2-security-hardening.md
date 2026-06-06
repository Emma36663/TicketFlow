# Change: 认证安全加固与代码重构

**Owner:** #0 (sjc)  
**Date:** 2026-06-06  
**Status:** completed  
**Based on:** Cross-Context Review 审查结果

---

## Goal

根据 Cross-Context Review 发现的 72 个问题，修复登录系统相关的 P0 严重漏洞和 P1 高危问题，提升系统安全性和代码质量。

## Scope

- P0: UUID session token 替代数字 ID，防止 cookie 伪造
- P0: 提取 `getSessionUser()` 公共函数，消除 7 个 API 中的重复认证代码
- P0: 删除重复的 ROLE_LABELS/ROLE_ROUTES 定义
- P0: 统一登录/注册页 ROLES 数组
- P0: 修复 AuthGuard 死代码
- P0: 移除 dead `done` 状态
- P0: STATUS_OPTIONS / PRIORITY_OPTIONS 动态生成
- P1: 导航栏 DOM 结构修复（空占位 div + 重复 ID）
- P1: Cookie secure + sameSite strict
- P1: 注册密码强度 4→8 字符 + 复杂度
- P1: 登录速率限制（5 次失败锁定 15 分钟）
- P1: constants.ts 统一导出

## Out of Scope

- bcrypt 密码哈希（Phase 2）
- 生产数据库迁移（Phase 3）

---

## Acceptance Criteria

- [x] session cookie 值不可预测（UUID）
- [x] 所有 API 使用统一的 `getSessionUser()` 认证
- [x] completers API 添加认证检查
- [x] tickets/[id] GET 添加角色权限校验
- [x] ticket-constants.ts 不再重复定义 ROLE_LABELS/ROLE_ROUTES
- [x] 登录/注册页 ROLES 来自 `role-config.ts` 的 `ROLES_OPTIONS`
- [x] AuthGuard 无不可达代码
- [x] TicketStatus 类型中无 `done`
- [x] 导航栏无重复 DOM ID 和空占位 div
- [x] Cookie 设置 secure + sameSite strict
- [x] 注册密码最低 8 字符 + 必须含字母和数字
- [x] 登录 5 次失败锁定 15 分钟
- [x] 编译通过
- [x] 测试 15/15 文件 109/109 条通过

---

## 详细改动

### 1. 新建 `src/lib/auth-utils.ts` — session + 速率限制

**核心能力：**

```ts
// UUID session token（替代数字 ID）
createSession(userId: string): string

// 统一认证函数（替代所有 API 中的手动 cookie 读取）
getSessionUser(request: NextRequest): User | null

// 速率限制
checkLoginRateLimit(key: string): string | null
recordLoginFailure(key: string): void
clearLoginAttempts(key: string): void

// Cookie 辅助
setSessionCookie(response, token)     // secure + sameSite strict
clearSessionCookie(response)
```

### 2. 认证 API 重构 `src/app/api/auth/route.ts`

**Before → After:**

| 项目 | 修改前 | 修改后 |
|---|---|---|
| Cookie 值 | 用户数字 ID（"1"） | `crypto.randomUUID()` |
| secure 标志 | 无 | `true` |
| sameSite | `lax` | `strict` |
| 速率限制 | 无 | 5 次失败锁定 15 分钟 |

### 3. 所有 API 统一认证 `src/app/api/*/route.ts`

修改了 7 个 API 文件，全部从手动 cookie 读取改为 `getSessionUser()`：

```diff
- const sessionId = request.cookies.get("tf_session")?.value;
- if (!sessionId) return NextResponse.json({ error: "未登录" }, { status: 401 });
- const user = getUserById(sessionId);
+ const user = getSessionUser(request);
```

### 4. 权限加固

| API | 修改前 | 修改后 |
|---|---|---|
| `users/completers` | **无认证** | `getSessionUser()` 校验 |
| `tickets/[id]` GET | 仅检查登录 | 住户只看自己的，技师只看分配的 |
| `assets/[id]` GET | 仅检查登录 | 必须 `property_manager` 角色 |

### 5. 常量清理

| 文件 | 改动 |
|---|---|
| `ticket-constants.ts` | 删除重复的 ROLE_LABELS/ROLE_ROUTES，改为从 role-config.ts 导入并 re-export |
| `role-config.ts` | 新增 `TEST_USERNAMES`、`ROLES_OPTIONS` |
| `constants.ts` | 统一导出 role-config + ticket-constants 全部内容 |

### 6. 类型清理 `src/lib/types.ts`

```diff
- export type TicketStatus = "submitted" | "dispatched" | "doing" | "done" | "waiting_feedback" | "completed" | "cancelled";
+ export type TicketStatus = "submitted" | "dispatched" | "doing" | "waiting_feedback" | "completed" | "cancelled";
```

同时清理了 `done` 在以下文件中的 10+ 处引用：
- `ticket-card.tsx`、`ticket-detail-dialog.tsx`
- `technician-portal/page.tsx`、`resident/page.tsx`
- `tickets/[id]/route.ts`（VALID_TRANSITIONS）

### 7. STATUS_OPTIONS / PRIORITY_OPTIONS 动态生成

```diff
- const STATUS_OPTIONS = [
-   { value: "", label: "全部状态" },
-   { value: "submitted", label: "已提交" },
-   ...
- ];
+ const STATUS_OPTIONS = [
+   { value: "", label: "全部状态" },
+   ...Object.entries(STATUS_LABELS).map(([value, label]) => ({ value, label })),
+ ];
```

### 8. 导航栏 DOM 修复

`layout.tsx` 中移除空占位 div，导航栏完整移入 `app-shell.tsx`：

```diff
- <nav>
-   <div id="nav-links" />     ← 空占位
-   <div id="nav-user" />      ← 空占位
- </nav>
- <ClientLayout>{children}</ClientLayout>

+ <ClientLayout>{children}</ClientLayout>  // 导航栏在 ClientLayout 内部渲染
```

### 9. 注册密码策略 `src/app/api/auth/register/route.ts`

```diff
- if (password.length < 4)
-   return error("密码至少需要4个字符");

+ if (password.length < 8)
+   return error("密码至少需要8个字符，且需包含字母和数字");
+ if (!/[a-zA-Z]/.test(password) || !/[0-9]/.test(password))
+   return error("密码必须包含至少一个字母和一个数字");
```

### 10. AuthGuard 清理 `src/components/auth-guard.tsx`

删除了角色不匹配时的条件渲染分支（`useRequireAuth` 已在内部执行重定向，该代码不可达）。

---

## 涉及文件清单

| 文件 | 改动类型 | 说明 |
|---|---|---|
| `src/lib/auth-utils.ts` | **新增** | session + 速率限制 |
| `src/app/api/auth/route.ts` | 重写 | UUID token + secure cookie + 速率限制 |
| `src/app/api/auth/me/route.ts` | 修改 | 改用 getSessionUser |
| `src/app/api/auth/register/route.ts` | 修改 | 密码强度 8 字符 + 复杂度 |
| `src/app/api/tickets/route.ts` | 修改 | 改用 getSessionUser |
| `src/app/api/tickets/[id]/route.ts` | 修改 | getSessionUser + 权限校验 |
| `src/app/api/assets/route.ts` | 修改 | 改用 getSessionUser |
| `src/app/api/assets/[id]/route.ts` | 修改 | getSessionUser + 角色限制 |
| `src/app/api/users/completers/route.ts` | 修改 | 添加认证检查 |
| `src/lib/types.ts` | 修改 | 移除 done 状态 |
| `src/lib/ticket-constants.ts` | 重写 | 删除重复 ROLE + 动态选项 + VALID_TRANSITIONS |
| `src/lib/role-config.ts` | 扩展 | 新增 TEST_USERNAMES、ROLES_OPTIONS |
| `src/lib/constants.ts` | 重写 | 统一导出入口 |
| `src/components/auth-guard.tsx` | 修改 | 移除死代码 |
| `src/components/app-shell.tsx` | 修改 | 内嵌导航栏 |
| `src/app/layout.tsx` | 修改 | 移除空占位 div |
| `src/app/login/page.tsx` | 修改 | 使用 ROLES_OPTIONS |
| `src/app/register/page.tsx` | 修改 | 使用 ROLES_OPTIONS + 密码提示更新 |
| `src/components/ticket-card.tsx` | 修改 | 移除 done 引用 |
| `src/components/ticket-detail-dialog.tsx` | 修改 | 移除 done 引用 |
| `src/app/technician-portal/page.tsx` | 修改 | 移除 done 引用 |
| `src/app/resident/page.tsx` | 修改 | 移除 done 引用 |
| `src/__tests__/data/user-data.test.ts` | 修改 | 角色值迁移 |
| `vitest.config.ts` | 修改 | 排除检查 |

---

## Tasks

- [x] 创建 auth-utils.ts（UUID session + 速率限制）
- [x] 重构所有 API 使用 getSessionUser()
- [x] 删除 ticket-constants.ts 重复角色常量
- [x] 登录/注册页统一使用 ROLES_OPTIONS
- [x] 修复 AuthGuard 死代码
- [x] 移除 done 状态 + 动态生成选项
- [x] 修复导航栏 DOM 结构
- [x] Cookie secure + sameSite strict
- [x] 注册密码 4→8 + 复杂度校验
- [x] 登录速率限制
- [x] constants.ts 统一导出
- [x] completers API 添加认证
- [x] tickets/[id] GET 添加权限校验
- [x] assets/[id] GET 添加角色限制
- [x] 编译通过
- [x] 测试 15/15 109/109 通过
- [x] 推送到 Gitee
