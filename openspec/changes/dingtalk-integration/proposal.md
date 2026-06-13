# Change: 钉钉登录集成

**Owner:** #0 (sjc)  
**Date:** 2026-06-13  
**Status:** completed

---

## Goal

登录页面集成钉钉 OAuth 单点登录。

## Scope

- 钉钉 OAuth2 授权流程（生产环境需 AppKey/AppSecret）
- 开发模式模拟登录（无需真实钉钉应用）
- 首次钉钉登录自动创建本地用户
- 登录页新增"钉钉登录"按钮

## Out of Scope

- 钉钉消息通知
- 钉钉审批流程
- 钉钉组织架构同步

## Acceptance Criteria

- [x] 登录页显示"钉钉登录"按钮
- [x] 开发模式下点击自动登录（demo001/demo002）
- [x] 钉钉用户首次登录自动创建本地账号
- [x] 已有钉钉用户再次登录复用已有账号
- [x] 编译 zero error
- [x] 测试 124/124 全绿

## 涉及文件

| 文件 | 改动 |
|---|---|
| `src/lib/dingtalk.ts` | 新建 — 钉钉 OAuth 配置 + 开发模式模拟 |
| `src/lib/types.ts` | User 增加 dingtalkId/dingtalkName 字段 |
| `src/lib/user-data.ts` | 新增 findByDingtalkId() |
| `src/app/api/auth/dingtalk/route.ts` | 新建 — 钉钉授权重定向 |
| `src/app/api/auth/dingtalk/callback/route.ts` | 新建 — OAuth 回调处理 |
| `src/app/login/page.tsx` | 新增钉钉登录按钮 |
| `data/app.db` | ALTER TABLE users 新增 dingtalk_id/dingtalk_name |
