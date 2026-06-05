# Change: Ticket Center — 工单中心

- **版本**: v1.0
- **日期**: 2026-05-30
- **作者**: #3

## Goal
实现工单中心（Ticket Center）页面，作为物业管理系统的核心信息枢纽，提供工单的全局查看、搜索筛选、详情查看能力，并建立与其他业务中心的导航连接。

## Scope
- 工单列表展示：展示当前角色可见的所有工单
- 搜索功能：按工单标题和描述进行关键词搜索
- 状态筛选：按工单状态（已提交/已调度/进行中/已完成）筛选
- 优先级筛选：按工单优先级（低/中/高）筛选
- 工单详情弹窗：通过 Radix UI Dialog 展示完整工单信息
- 工作流导航：提供前往调度中心、技师门户、反馈中心、财务中心的导航入口
- 导航栏集成：在全局导航栏添加工单中心入口

## Out of Scope
- 工单创建（已由 submitter 页面负责）
- 工单调度（已由 dispatcher 页面负责）
- 工单完成操作（已由 completer 页面负责）
- 跨模块数据联动（Phase 2）
- 其他中心页面的实际实现（由各负责人负责）

## Acceptance Criteria
- [x] 所有已登录用户可访问 `/ticket-center` 路由
- [x] 页面展示当前角色可见的所有工单列表
- [x] 搜索框支持按标题和描述进行实时搜索
- [x] 状态筛选下拉框可过滤指定状态的工单
- [x] 优先级筛选下拉框可过滤指定优先级的工单
- [x] 搜索与筛选可组合使用
- [x] 点击"查看详情"按钮弹出工单详情弹窗
- [x] 详情弹窗显示完整的工单信息（标题、描述、状态、优先级、提交者、指派人、到期日期、时间戳）
- [x] 逾期工单在列表和详情中均有逾期提示
- [x] 页面底部提供 4 个工作流导航卡片（调度中心、技师门户、反馈中心、财务中心）
- [x] 详情弹窗内提供前往调度中心的快捷链接
- [x] 导航栏对所有已登录用户显示"工单中心"链接
- [x] TypeScript 编译通过，无类型错误

## Design Notes

### 技术选型
- **页面路由**: `/ticket-center`，与 openspec 模块命名一致
- **详情展示**: 使用 Radix UI Dialog 弹窗，保持用户在列表上下文中
- **搜索/筛选**: 纯客户端过滤（数据集小，API 已返回完整列表）
- **筛选控件**: 使用原生 `<select>` 保持与现有代码风格一致

### 组件架构
```
app-shell.tsx (导航: 工单中心 + 角色链接)
  └─ ticket-center/page.tsx
       ├─ ticket-filters.tsx (搜索 + 状态 + 优先级)
       ├─ ticket-card.tsx (复用已有组件)
       ├─ ticket-detail-dialog.tsx (Radix Dialog)
       └─ 工作流导航区 (4 个 Link 卡片)
```

### 复用的已有代码
- `src/components/ticket-card.tsx` — 工单卡片组件（带 actions 插槽）
- `src/components/session-provider.tsx` — 认证上下文
- `src/lib/types.ts` — Ticket 类型定义
- `src/lib/constants.ts` — STATUS_LABELS, STATUS_COLORS, PRIORITY_LABELS, PRIORITY_COLORS
- `src/lib/utils.ts` — cn() 工具函数
- `src/app/api/tickets/route.ts` — GET /api/tickets 接口

### 首次引入的依赖使用
- `@radix-ui/react-dialog` — 工单详情弹窗
- `@radix-ui/react-separator` — 详情弹窗内的分隔线
- `lucide-react` — Search、X、ArrowRight、ClipboardList、ArrowRightCircle 图标
- `usePathname` (next/navigation) — 导航栏当前路径高亮

### 认证策略
- 使用 `useSession()` 而非 `useRequireAuth()`，因为工单中心对所有已登录角色开放
- API 层已有角色过滤：提交者只看自己的，完成者只看指派给自己的，调度者看全部

## Tasks
- [x] 扩展 `src/lib/constants.ts`：新增 STATUS_OPTIONS、PRIORITY_OPTIONS 筛选选项数组
- [x] 创建 `src/components/ticket-filters.tsx`：搜索框 + 状态/优先级筛选下拉框
- [x] 创建 `src/components/ticket-detail-dialog.tsx`：Radix Dialog 工单详情弹窗
- [x] 创建 `src/app/ticket-center/page.tsx`：工单中心主页面
- [x] 修改 `src/components/app-shell.tsx`：导航栏添加工单中心链接
- [x] 修复 `src/app/api/tickets/[id]/route.ts`：修复已有的 TypeScript 类型错误
- [x] 配置 `next.config.ts`：添加 turbopack root 解决中文路径编码问题
- [x] 构建验证：`npm run build` 通过，路由 `/ticket-center` 已注册

---

## 2026-06-05 第二阶段 UX 优化

**任务**: 工单中心 UX 优化（Task 7）
**依赖**: Task 1 (Toast 组件) ✅
**来源**: `docs/UX_IMPROVEMENT_PLAN.md`

### 高管部署指令

- TicketFilters 加日期范围筛选（开始日期 → 结束日期）
- TicketDetailDialog 改造：动态跳转按钮（根据状态跳不同页面）、状态变更时间线
- 新增 CSV 导出按钮（浏览器端 Blob 下载，含 BOM 头避免中文乱码）
- 弹窗内 completed/paid 状态不显示跳转按钮
- 导出 CSV 包含：工单 ID、标题、状态、创建时间、处理人、费用

### 时间线

| 时间 | 事件 |
|------|------|
| 上午 | 高管审查 UX Improvement Plan，确认工单中心任务范围 |
| 中午 | 高管在 conversation-log 下达部署指令，分配给 ticket-center-agent |
| 下午 | 待执行 |
| 傍晚 | 待验收 |
