<!-- BEGIN:nextjs-agent-rules -->
# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` before writing any code. Heed deprecation notices.
<!-- END:nextjs-agent-rules -->

# 登录认证系统（所有模块必须接入）

本项目已内置完整的登录认证系统，详见 `docs/AUTH_GUIDE.md`。

## 在新页面中接入登录

**最简单的方式 — 用 AuthGuard 包一下：**

```tsx
import { AuthGuard } from "@/components/auth-guard";

export default function MyPage() {
  return (
    <AuthGuard role="technician">   {/* 换成你需要的角色 */}
      {(user) => (
        <div>
          <h1>我的工作台</h1>
          <p>欢迎, {user.displayName}</p>
        </div>
      )}
    </AuthGuard>
  );
}
```

## 可用角色

- `"resident"` — 住户
- `"property_manager"` — 物业管理员
- `"dispatcher"` — 调度员
- `"technician"` — 维修人员
- `"warehouse_manager"` — 仓库管理员
- `"finance_staff"` — 财务

## 重要规则

- **所有功能页面都必须加登录保护**（用 AuthGuard 或 useRequireAuth）
- 未登录用户会自动跳转到 `/login`
- 角色不匹配会自动跳转到正确的角色页面
- API 路由通过 `tf_session` cookie 识别用户
- 不要在自己的模块里重新实现登录逻辑
