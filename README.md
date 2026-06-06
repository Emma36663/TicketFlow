# 智慧物业管理平台

基于角色的物业管理平台，支持住户报修、工单调度、维修跟踪、费用管理、仓库物料和资产管理的统一工作流系统。

---

## 快速开始

```bash
npm install
npm run dev        # 开发服务器 → http://localhost:3000
npm run build      # 生产构建
npx vitest run     # 运行测试
```

---

## 测试账号

所有账号密码均为 `123456`：

| 身份 | 用户名 | 可访问页面 |
|---|---|---|
| 住户 | `zhangsan` | 住户服务台、我的工单、反馈中心 |
| 物业管理员 | `lisi` | 物业仪表盘、工单中心、资产管理 |
| 调度员 | `wangwu` | 调度中心、工单中心 |
| 维修人员 | `zhaoliu` | 技师门户（接单/维修/领料/上传照片） |
| 财务 | `qianqi` | 财务中心（费用报告/支付管理） |
| 仓库管理员 | `sunba` | 仓库管理（物料入库/出库/库存） |

---

## 系统架构

```
src/
├── app/                    # Next.js App Router 页面和 API
│   ├── login/              # 登录页
│   ├── register/           # 注册页
│   ├── profile/            # 个人信息（所有角色通用）
│   ├── resident/           # 住户服务台 + 我的工单 + 个人资料
│   ├── property-manager/   # 物业仪表盘
│   ├── dispatch-center/    # 调度中心
│   ├── technician-portal/  # 技师门户
│   ├── feedback-center/    # 反馈中心
│   ├── finance-center/     # 财务中心
│   ├── asset-management/   # 资产管理
│   ├── ticket-center/      # 工单中心（跨角色视图）
│   ├── warehouse/          # 仓库管理
│   └── api/                # API 路由
├── components/             # 共享组件
│   ├── auth-guard.tsx      # 登录守卫（通用）
│   ├── user-profile.tsx    # 个人资料编辑
│   ├── app-shell.tsx       # 应用外壳（导航 + Session）
│   ├── session-provider.tsx # 认证状态管理
│   ├── loading-spinner.tsx  # 加载指示器
│   ├── error-alert.tsx      # 错误提示
│   └── ...
├── lib/                    # 工具库
│   ├── types.ts            # 类型定义
│   ├── role-config.ts      # 角色配置（单一数据源）
│   ├── auth-utils.ts       # 认证工具（session/速率限制）
│   ├── ticket-data.ts      # 工单数据层
│   ├── user-data.ts        # 用户数据层
│   ├── material-data.ts    # 物料数据层
│   └── ...
└── __tests__/              # 测试（16 文件 / 124 条）
```

---

## 工单流程

```
住户提交报修 → 调度员分配技师 → 技师接单维修 → 技师完工上报费用
    ↓                                                      ↓
  可撤销                                            住户确认评价
                                                        ↓
                                              财务审核支付
```

**状态流转：** `submitted → dispatched → doing → waiting_feedback → completed`

---

## 技术栈

| 类别 | 技术 |
|---|---|
| 框架 | Next.js 16 (App Router) |
| 语言 | TypeScript 5 |
| 样式 | Tailwind CSS 4 |
| UI 组件 | Radix UI |
| 测试 | Vitest 4 + Testing Library |
| 数据层 | JSON 文件存储（Phase 1） |

---

## 开发规范

### 新建页面接入登录

```tsx
import { AuthGuard } from "@/components/auth-guard";

export default function MyPage() {
  return (
    <AuthGuard role="technician">
      {(user) => <div>欢迎, {user.displayName}</div>}
    </AuthGuard>
  );
}
```

### API 认证

```ts
import { getSessionUser } from "@/lib/auth-utils";

export async function GET(request: NextRequest) {
  const user = getSessionUser(request);
  if (!user) return NextResponse.json({ error: "未登录" }, { status: 401 });
  // ...
}
```

### 测试规范

- 测试文件 **不要** `import from "vitest"`（`globals: true` 已全局注入）
- 数据层/lib 测试用 Node 环境，组件/模块测试用 jsdom 环境

---

## 文档索引

| 文档 | 说明 |
|---|---|
| [AUTH_GUIDE.md](docs/AUTH_GUIDE.md) | 登录系统接入指南 |
| [TEST_GUIDE.md](docs/TEST_GUIDE.md) | 测试结构和使用说明 |
| [CHANGELOG.md](docs/CHANGELOG.md) | 开发记录 |
| [TASK_ALLOCATION.md](docs/TASK_ALLOCATION.md) | CCR 审查任务分配 |
| [openspec/](openspec/) | 变更提案和架构规范 |

---

## 团队分工

| 成员 | 模块 |
|---|---|
| #0 sjc | 登录注册 + 共享基础设施 |
| #1 | 物业仪表盘 Dashboard |
| #2 | 住户门户 Resident Portal |
| #3 | 工单中心 Ticket Center |
| #4 | 调度中心 Dispatch Center |
| #5 | 技师门户 Technician Portal |
| #6 | 反馈中心 Feedback Center |
| #7 | 财务中心 Finance Center |
| #8 | 资产管理 Asset Management |

---

## 开发阶段

| 阶段 | 目标 |
|---|---|
| Phase 1 | 独立模块开发，JSON mock 数据 |
| Phase 2 | 统一数据源，API 对接 |
| Phase 3 | 端到端演示流程 |
