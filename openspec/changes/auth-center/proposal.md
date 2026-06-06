# Change: 登录注册体验优化

**Owner:** #0 (sjc)  
**Date:** 2026-06-06  
**Status:** completed

---

## Goal

优化登录注册流程，提升用户体验和安全性。

## Scope

1. **注册 — 确认密码**：增加"确认密码"字段，前后端双重校验
2. **注册 — 角色变身份**：下拉框标签从"角色"改为"身份"
3. **注册 — 联系电话**：增加联系电话输入框
4. **登录 — 移除身份选择**：一个账户对应一个固定身份，登录时无需再选

## Out of Scope

- 短信/邮箱验证
- 第三方登录
- 找回密码

---

## Acceptance Criteria

- [x] 注册页有确认密码字段，两次输入不一致时提示错误
- [x] 注册页角色下拉框标签显示"身份"
- [x] 注册页有联系电话输入框
- [x] 注册 API 校验确认密码和联系电话
- [x] 登录页移除身份下拉框
- [x] 登录 API 不再要求 role 参数，改为自动匹配账户身份
- [x] 所有现有测试通过（15 文件 / 109 条）

---

## 详细改动

### 1. 注册页 `src/app/register/page.tsx`

**Before → After:**

| 字段 | 修改前 | 修改后 |
|---|---|---|
| 密码 | 无确认 | 新增"确认密码"输入框 |
| 身份 | 标签"角色"，占位"请选择角色" | 标签"身份"，占位"请选择身份" |
| 联系电话 | 无 | 新增手机号输入框（选填） |

**关键代码变更：**
- 新增 `confirmPassword` 状态和输入框
- 前端校验：`password !== confirmPassword` 时提示"两次输入的密码不一致"
- 新增 `phone` 状态和输入框
- 表单提交时多传 `confirmPassword` 和 `phone` 字段
- 角色标签文字从 `<label>角色</label>` 改为 `<label>身份</label>`

### 2. 登录页 `src/app/login/page.tsx`

**Before → After:**

| 元素 | 修改前 | 修改后 |
|---|---|---|
| 身份下拉框 | 有 `<select>` 选择角色 | **移除** |

**关键代码变更：**
- 删除 `role` 状态 (`useState("")`)
- 删除角色 `<select>` 下拉框及其 `<option>` 列表
- 登录请求 body 从 `{ username, password, role }` 改为 `{ username, password }`
- 删除 `import { ROLES_OPTIONS }` 中对下拉框的引用（测试账号区仍保留）

### 3. 登录 API `src/app/api/auth/route.ts`

**关键代码变更：**
- 请求参数：`{ username, password, role }` → `{ username, password }`
- 校验错误：`"用户名、密码和角色不能为空"` → `"用户名和密码不能为空"`
- **删除** 角色匹配校验逻辑：
  ```diff
  - if (user.role !== role) {
  -   return NextResponse.json(
  -     { error: "角色不匹配，请选择正确的角色" },
  -     { status: 403 }
  -   );
  - }
  ```

### 4. 注册 API `src/app/api/auth/register/route.ts`

**关键代码变更：**
- 请求参数新增 `confirmPassword` 和 `phone`
- 新增确认密码校验：
  ```ts
  if (password !== confirmPassword) {
    return NextResponse.json(
      { error: "两次输入的密码不一致" },
      { status: 400 }
    );
  }
  ```
- 新增 `phone` 字段透传给 `createUser()`
- 错误消息 `"无效的角色"` → `"无效的身份"`

### 5. 用户数据层 `src/lib/user-data.ts`

**关键代码变更：**
- `createUser()` 参数新增 `phone?: string`
- 新建用户时写入 `phone: data.phone || ""`

### 6. 登录测试 `src/__tests__/modules/auth/login.test.tsx`

**关键代码变更：**
- 删除所有 `await u.selectOptions(screen.getByRole("combobox"), "resident")` 调用（3 处）
- 测试不再依赖角色下拉框的存在

---

## 涉及文件清单

| 文件 | 改动类型 | 说明 |
|---|---|---|
| `src/app/register/page.tsx` | 修改 | 确认密码 + 身份标签 + 联系电话 |
| `src/app/login/page.tsx` | 修改 | 移除身份下拉框，简化登录 |
| `src/app/api/auth/route.ts` | 修改 | 移除 role 参数和角色匹配校验 |
| `src/app/api/auth/register/route.ts` | 修改 | 增加 confirmPassword + phone 校验 |
| `src/lib/user-data.ts` | 修改 | createUser 增加 phone 字段 |
| `src/__tests__/modules/auth/login.test.tsx` | 修改 | 适配新登录流程 |
| `openspec/changes/auth-center/proposal.md` | 新增 | 本变更提案 |

---

## Tasks

- [x] 修改 `src/app/api/auth/register/route.ts`：校验 confirmPassword + phone
- [x] 修改 `src/app/api/auth/route.ts`：移除 role 参数
- [x] 修改 `src/app/register/page.tsx`：确认密码 + 联系电话 + 标签改名
- [x] 修改 `src/app/login/page.tsx`：移除角色下拉框
- [x] 修改 `src/lib/user-data.ts`：createUser 支持 phone
- [x] 修改 `src/__tests__/modules/auth/login.test.tsx`：适配新流程
- [x] 编译验证通过
- [x] 测试 15/15 文件 109/109 条全部通过
- [x] 推送到 Gitee
