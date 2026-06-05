# Change: 物业管理员仪表盘 — 从空壳到真实数据

**日期**: 2026-06-05
**依赖**: Task 1 (Toast 组件) ✅
**来源**: `docs/UX_IMPROVEMENT_PLAN.md`

## 背景

物业管理员页面 `/property-manager` 当前是空壳——所有统计卡片都是硬编码的 `0`，没有真实的工单数据。这是本轮 UX 优化中改动最大的页面。

## 改动内容

### 1. 真实数据接入
- 通过 `fetch("/api/tickets")` 获取全部工单数据
- 统计卡片替换硬编码为动态计算：
  - 待处理数：`submitted` 状态工单数
  - 进行中数：`dispatched + doing` 状态工单数
  - 已完成数：`completed + paid` 状态工单数
  - 本月费用总计：当月已完成工单的 `materialCost + laborCost` 合计
  - 满意度率：从 `feedback` 数据计算

### 2. 近期工单列表
- 列表取最近 5 条工单
- 每条显示：标题、状态标签（彩色 pill）、负责人、创建时间
- 每条带"查看详情"按钮，点击跳转到 `/ticket-center`

### 3. 快捷入口
- 两张卡片："资产管理" → `/asset-management`，"工单中心" → `/ticket-center`

### 4. 布局
- 上面一行：5 个统计卡片（grid）
- 下面两列：左列近期工单列表，右列快捷入口

## 涉及文件

| 文件 | 改动 |
|------|------|
| `src/app/property-manager/page.tsx` | 全面改造：数据接入、统计卡片、近期列表、快捷入口 |

---

## 2026-06-05 时间线

| 时间 | 事件 |
|------|------|
| 上午 | 高管审查 UX Improvement Plan，确认物业管理页任务范围 |
| 中午 | 高管在 conversation-log 下达部署指令，分配给 property-agent |
| 下午 | ✅ property-agent 完成实现：真实API数据接入、5项统计卡片、近期工单列表(5条+状态标签)、快捷入口卡片 |
| 傍晚 | ✅ 高管验收通过 — 4/4 需求全部满足 |
