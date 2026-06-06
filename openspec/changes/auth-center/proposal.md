# Change: 登录注册体验优化

**Owner:** #0 (sjc)  
**Date:** 2026-06-06  
**Status:** in-progress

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

## Acceptance Criteria

- [ ] 注册页有确认密码字段，两次输入不一致时提示错误
- [ ] 注册页角色下拉框标签显示"身份"
- [ ] 注册页有联系电话输入框
- [ ] 注册 API 校验确认密码和联系电话
- [ ] 登录页移除身份下拉框
- [ ] 登录 API 不再要求 role 参数，改为自动匹配账户身份
- [ ] 所有现有测试通过

## Design Notes

- `auth/register/route.ts`：增加 `confirmPassword` 和 `phone` 字段校验
- `auth/route.ts`：移除 `role` 参数校验，直接根据 `username + password` 认证
- `login/page.tsx`：删除角色下拉框和相关状态
- `register/page.tsx`：增加确认密码和联系电话，标签改名
- `user-data.ts`：`createUser` 增加 `phone` 字段

## Tasks

- [ ] 修改 `src/app/api/auth/register/route.ts`：校验 confirmPassword + phone
- [ ] 修改 `src/app/api/auth/route.ts`：移除 role 参数
- [ ] 修改 `src/app/register/page.tsx`：确认密码 + 联系电话 + 标签改名
- [ ] 修改 `src/app/login/page.tsx`：移除角色下拉框
- [ ] 编译验证 + 测试通过
- [ ] 推送到 Gitee
