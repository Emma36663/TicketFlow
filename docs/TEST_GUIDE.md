# 测试指南

## 运行测试

```bash
# 运行全部测试
npx vitest run

# 监听模式（开发时用）
npx vitest

# 运行单个模块测试
npx vitest run src/__tests__/modules/finance-center/

# 运行单个文件
npx vitest run src/__tests__/data/user-data.test.ts
```

## 测试结构

```
src/__tests__/
├── components/          # 组件单元测试
│   ├── ticket-card.test.tsx
│   ├── ticket-form.test.tsx
│   └── toast.test.tsx
├── data/                # 数据层单元测试（Node 环境）
│   ├── data.test.ts
│   └── user-data.test.ts
├── lib/                 # 工具函数单元测试（Node 环境）
│   ├── constants.test.ts
│   └── utils.test.ts
└── modules/             # 模块集成测试（jsdom 环境）
    ├── auth/
    │   └── login.test.tsx
    ├── dispatch-center/
    │   └── dispatcher.test.tsx
    ├── feedback-center/
    │   └── feedback.test.tsx
    ├── finance-center/
    │   └── finance.test.tsx
    ├── resident-portal/
    │   └── submitter.test.tsx
    ├── technician-portal/
    │   └── completer.test.tsx
    └── ticket-center/
        └── ticket-center.test.tsx
```

## 测试统计

| 类别 | 文件数 | 测试数 | 环境 |
|---|---|---|---|
| 组件单元测试 | 3 | 20 | jsdom |
| 数据层测试 | 2 | 18 | Node |
| 工具函数测试 | 2 | 12 | Node |
| 模块集成测试 | 8 | 59 | jsdom |
| **合计** | **15** | **109** | |

## 技术栈

- **Vitest 4.x** — 测试框架
- **@testing-library/react** — 组件渲染
- **@testing-library/user-event** — 用户交互模拟
- **@testing-library/jest-dom** — DOM 断言扩展
- **jsdom** — 浏览器环境模拟

## 注意事项

1. 测试文件不要 `import ... from "vitest"`，因为 `vitest.config.ts` 已设置 `globals: true`，`describe`、`it`、`expect`、`vi` 等自动可用
2. 数据层和工具函数测试使用 Node 环境（更快），组件和模块测试使用 jsdom 环境
3. 每个模块测试独立 mock `next/navigation` 和 `session-provider`，互不干扰
