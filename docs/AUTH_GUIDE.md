# 登录系统接入指南

其他模块开发者只需 **2 行代码** 即可接入登录系统，获得完整的认证和角色保护。

---

## 快速接入

### 方式一：AuthGuard 组件（推荐，最简单）

```tsx
import { AuthGuard } from "@/components/auth-guard";

export default function MyPage() {
  return (
    <AuthGuard role="technician">
      {(user) => (
        <div>
          <h1>维修人员工作台</h1>
          <p>欢迎, {user.displayName}</p>
          {/* 你的页面内容 */}
        </div>
      )}
    </AuthGuard>
  );
}
```

**AuthGuard 自动帮你处理：**
- ✅ 未登录 → 自动跳转到 `/login`
- ✅ 角色不对 → 自动跳转到正确的角色页面
- ✅ 加载中 → 显示"加载中..."
- ✅ 登录成功 → 渲染你的页面，并传入 `user` 对象

### 方式二：useRequireAuth Hook（需要更多控制）

```tsx
"use client";

import { useRequireAuth } from "@/components/session-provider";

export default function MyPage() {
  const { user, loading } = useRequireAuth("dispatcher");

  if (loading || !user) {
    return <div>加载中...</div>;
  }

  return <div>欢迎, {user.displayName}</div>;
}
```

### 方式三：只要求登录，不限角色

```tsx
<AuthGuard>   {/* 不传 role，只要登录就能访问 */}
  <SharedPage />
</AuthGuard>
```

---

## 5 种角色标识

| 角色 | `UserRole` | 路由 |
|---|---|---|
| 住户 | `"resident"` | `/resident` |
| 物业管理员 | `"property_manager"` | `/property-manager` |
| 调度员 | `"dispatcher"` | `/dispatch-center` |
| 维修人员 | `"technician"` | `/technician-portal` |
| 财务 | `"finance_staff"` | `/finance-center` |

---

## Session 信息

登录成功后，用户对象包含：

```ts
{
  id: string;          // 用户 ID
  username: string;    // 用户名
  role: UserRole;      // 角色
  displayName: string; // 显示名称
}
```

---

## API 接口

调用 API 时，浏览器会自动携带 `tf_session` cookie（httpOnly），后端通过以下方式获取当前用户：

```ts
// 在 API Route 中
const sessionId = request.cookies.get("tf_session")?.value;
const user = getUserById(sessionId);
```

---

## 测试账号

所有账号密码均为 `123456`：

| 角色 | 用户名 |
|---|---|
| 住户 | `zhangsan` |
| 物业管理员 | `lisi` |
| 调度员 | `wangwu` |
| 维修人员 | `zhaoliu` |
| 财务 | `qianqi` |
