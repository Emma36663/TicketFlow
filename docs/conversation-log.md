# TicketFlow UX 优化 — 高管会话日志

> **角色**: 项目高管 (Project Executive)
> **创建时间**: 2026-06-05
> **目标**: 协调 8 个 UX 优化任务的执行，记录与各 Agent 的沟通决策

---

## 项目总览

```
任务 1 (Toast 组件) — 必须先做
 └── 任务 2-8 — 全部可以并行执行
```

| 任务 | 负责人 | 状态 | 备注 |
|------|--------|------|------|
| 任务 1: Toast 组件 | Toast Agent | ✅ 完成 | 实现+测试+TS检查全部通过 |
| 任务 2: 住户页 | resident-agent | ✅ 完成 | 分组+撤销+去评价+toast，高管已验收（修复1个 `<a>`→`<Link>` 问题） |
| 任务 3: 调度员页 | dispatch-agent | ✅ 完成 | 代码已完备，零改动，正确识别 |
| 任务 4: 技师门户 | technician-agent | ✅ 完成 | 4/5 已就绪，仅修复费用验证逻辑 |
| 任务 5: 反馈中心 | feedback-agent | ✅ 完成 | 确认弹窗+Toast+链接修复+退回标签 |
| 任务 6: 财务中心 | finance-agent | ✅ 完成 | 支付确认+批量支付+内联展开+金额高亮 |
| 任务 7: 工单中心 | ticket-center-agent | ✅ 完成 | 日期筛选+动态跳转+时间线+CSV导出 |
| 任务 8: 物业管理 | property-agent | ✅ 完成 | 真实数据+5卡片+近期列表+快捷入口 |

---

## 执行记录

### 第一阶段：基础设施

#### 2026-06-05 — Toast 组件状态检查

**发现**：Toast 组件实现代码已全部完成，无需额外开发。

| 组件 | 文件 | 状态 |
|------|------|------|
| ToastProvider + useToast | `src/components/toast.tsx` | ✅ 完成 |
| CSS 动画 (slide-in + fade-out) | `src/app/globals.css` | ✅ 完成 |
| AppShell 集成 | `src/components/app-shell.tsx` | ✅ 完成 |
| 交互规范 | `openspec/changes/shared/toast-notification/` | ✅ 完成 |
| 单元测试 | `src/__tests__/components/toast.test.tsx` | 🟡 编写中 (Agent `a11b693`) |

**决策**：跳过多余开发，直接进入测试阶段。Toast 组件功能完备：`toast.success/error/info()` 三种类型、右下角固定定位、3秒自动消失、slide-in + fade-out 动画、X 关闭按钮、同时显示多条。

### 第二阶段：页面并行开发

#### 2026-06-05 — Token: 高管第一轮部署指令

Task 1（Toast）已验收通过。现在可以启动第二阶段，Task 2-8 全部解除阻塞，并行开战。

**核心价值观（所有 Agent 必须遵守）：**

1. **先读后写** — 动手前必须读完目标文件的全部代码，理解现有逻辑再改
2. **最小改动** — 不做"顺手重构"，不改不相关的代码，不加不必要的抽象。UX 优化 ≠ 重写
3. **Toast 统一接入** — 所有操作反馈必须用 `useToast()`，不要自己写弹窗/alert
4. **保持现有 AuthGuard 逻辑不动** — 不要改认证相关的代码

---

##### 任务 2: 住户页 (`/resident`) → resident-agent

**分配负责: resident 模块组**

**核心方向：**

- 状态分组是第一优先级。用户现在的最大痛点是所有工单混在一起，不知道哪些需要自己操作。分成四个折叠面板：待调度 / 维修中 / 待评价 / 已完成。默认展开"待评价"和"维修中"，其余折叠。
- 撤销功能只对 `submitted` 状态出现，调用 PATCH `/api/tickets/[id]` 把状态改成 `cancelled`。撤销前弹确认窗，撤销后用 toast.success 告知结果。
- `waiting_feedback` 工单必须有一个醒目的"去评价"按钮，点击后跳转到 `/feedback-center`。
- 提交报修成功后，用 `toast.success("工单已提交，等待调度员分配")` 通知用户。
- 不要重新设计整个页面布局，在现有卡片结构上叠加分组和操作按钮即可。

**验收标准：**
- [x] 工单按 4 个状态分组显示，可折叠展开
- [x] `submitted` 工单有撤销按钮，撤销后状态变更且 toast 提示
- [x] `waiting_feedback` 工单有"去评价"按钮
- [x] 提交报修后有 toast 反馈
- [x] TypeScript 编译无错误

---

#### 2026-06-05 — 任务 2 完成报告 (resident-agent)

**实现摘要：**

| 改动 | 文件 | 说明 |
|------|------|------|
| `TicketStatus` 新增 `"cancelled"` | `src/lib/types.ts` | 支持撤销状态 |
| `cancelled` 标签/颜色/选项 | `src/lib/ticket-constants.ts` | 状态常量完善 |
| resident `submitted → cancelled` 转换 | `src/app/api/tickets/[id]/route.ts` | API 授权 |
| 分组折叠 + 撤销 + 去评价 | `src/app/resident/page.tsx` | 主要 UI 改动 |
| 适配折叠默认状态 | `src/__tests__/modules/resident-portal/submitter.test.tsx` | 测试更新 |

**测试结果**：3/3 通过，TypeScript 无新增错误。

**关键决策**：
- 撤销后状态为 `cancelled`，不在任何分组中显示（用户主动撤销的工单直接消失）
- 默认仅展开"待评价"和"维修中"分组，"待调度"默认折叠
- 所有 toast 统一使用 `useToast()` hook

**等待高管验收批准** → 批准后即可合并。

---

##### 任务 3: 调度员页 (`/dispatch-center`) → dispatch-agent

**分配负责: dispatch 模块组**

**核心方向：**

- 用两个 Tab（或两个分区）把"待调度"和"已调度"清晰分开。这解决了当前用户最大的困惑——不知道哪些工单已经处理过了。
- 每个工单的调度表单必须是独立的（现在共用一个 form 对象是个严重 bug），用 `useState` 数组或 `Map<id, formData>` 来管理，每个工单有自己的 assignee/priority/dueDate 值。
- 已调度工单上放一个"重新调度"按钮，点击后展开内联表单。提交时调用同一个 PATCH API，但注意保留已有的值作为默认值。
- 调度成功后 toast: `"已指派给 [姓名]，工单已进入维修阶段"`。
- 重新调度成功后 toast: `"工单已重新指派给 [姓名]"`。
- 不要改 dispatch-center 的页面结构，在现有 Tab/列表框架内完成。

**验收标准：**
- [ ] "待调度"和"已调度"分区清晰，两个列表独立
- [ ] 每个工单的表单状态独立，切换工单不会互相覆盖
- [ ] 已调度工单可"重新调度"，操作后有 toast 通知
- [ ] 调度成功后工单从"待调度"移入"已调度"
- [ ] TypeScript 编译无错误

---

##### 任务 4: 技师门户 (`/technician-portal`) → technician-agent

**分配负责: technician 模块组**

**核心方向：**

- 最关键的需求是把"需返修"工单用红色高亮框标出来。这是技师最需要看到的信息——住户不满意意味着要重做。卡片上还要把住户反馈的内容直接展示出来（通常存在 ticket 对象的某个字段里）。
- `doing` 状态的工单加一个"无法完成"按钮，点击后弹出一个输入框让技师填写原因，然后把工单状态改回 `dispatched`（退给调度员重新分配）。
- 确认完成时的费用验证：laborCost 和 materialCost 两个字段至少有一个 > 0，否则不允许提交并弹出 toast.error 提示。如果两个值都是 0，也需要二次确认。
- 已完成工单做折叠：显示最近 3 条，其余的折叠到"查看更多已完成工单"下面。
- 每个状态变更操作都要有 toast 反馈。
- 不要动技师工单的数据流和 API 调用方式，只在 UI 层加交互和条件渲染。

**验收标准：**
- [ ] 需返修工单有红色高亮 + 住户反馈内容展示
- [ ] `doing` 工单有"无法完成"按钮，输入原因后驳回
- [ ] 完成时费用验证到位（不允许全 0）
- [ ] 已完成工单超过 3 条时折叠
- [ ] TypeScript 编译无错误

---

##### 任务 5: 反馈中心 (`/feedback-center`) → feedback-agent

**分配负责: feedback 模块组**

**核心方向：**

- 所有状态变更操作前必须有确认弹窗。"未解决"弹窗要说明后果："确认未解决？工单将退回维修人员重新处理"。"已解决"弹窗："确认工单已解决？"
- 反馈操作后用 toast 给用户明确指引：未解决 → `"维修人员将重新处理，请耐心等待"`；已解决 → `"感谢评价，工单已完成"`。
- 当前页面顶部的统计卡片（总数、已解决、未解决、满意度率）不需要重做，它们看起来已经是正确的。
- 但"查看全部"按钮当前是 `<span>`，不可点击——这是一个明显 bug。把它改成 `<Link>` 指向 `/ticket-center`。
- `doing + satisfied === false` 的工单要显示"维修人员处理中"的状态标签，让用户知道没被遗忘。

**验收标准：**
- [ ] 所有操作前有确认弹窗
- [ ] 操作后有 toast 反馈
- [ ] "查看全部"可点击跳转
- [ ] 退回工单有进度状态提示
- [ ] TypeScript 编译无错误

---

##### 任务 6: 财务中心 (`/finance-center`) → finance-agent

**分配负责: finance 模块组**

**核心方向：**

- 单笔支付确认和批量支付都加二次确认弹窗。
- 支付成功后 toast：`"工单 #[id] 已标记为已支付"`。
- "一键标记全部已支付"是一个便利功能——对当前筛选结果中所有未支付的工单批量操作。按钮放在列表上方，旁边显示未支付总金额（高亮，橙色大字）。
- 工单标题做成可点击的，点击后内联展开显示工单详情（描述、费用明细、状态时间线）。控制在这个页面内，不要弹出单独的弹窗。
- 统计概览区域的逻辑不需要大改，只需要把未支付总额那段用更醒目的样式展示。

**验收标准：**
- [ ] 单笔和批量支付都有确认弹窗
- [ ] 支付操作后有 toast 反馈
- [ ] "一键标记全部已支付"可以使用
- [ ] 未支付金额高亮显示
- [ ] TypeScript 编译无错误

---

##### 任务 7: 工单中心 (`/ticket-center`) → ticket-center-agent

**分配负责: ticket 模块组**

**核心方向：**

- `TicketFilters` 加两个 `<input type="date">` 字段：开始日期和结束日期。日期范围筛选要在 API 调用时作为查询参数传过去（看现有 API 是否支持日期参数，如不支持可能需要和工单中心的后端同学确认）。
- `TicketDetailDialog` 现有逻辑是显示工单信息 + 一个"前往调度中心"链接。改造这个链接为动态按钮——根据工单当前状态跳转到对应页面：
  - `submitted` → `/dispatch-center`
  - `dispatched/doing` → `/technician-portal`
  - `waiting_feedback` → `/feedback-center`
  - `paid/completed` → 只显示详情，不加跳转按钮
- 弹窗里加一个简单的状态时间线（用工单对象的 createdAt、assignedAt、startedAt、completedAt 等字段，有哪个显示哪个）。
- 导出功能：按钮放在筛选栏右侧，"导出 CSV"。用浏览器端生成：`Blob` + `URL.createObjectURL` + 隐藏 `<a>` 点击下载。CSV 包含：工单 ID、标题、状态、创建时间、处理人、费用。

**验收标准：**
- [ ] 日期范围筛选可用
- [ ] TicketDetailDialog 有动态跳转按钮
- [ ] 弹窗内有状态时间线
- [ ] CSV 导出功能可用
- [ ] TypeScript 编译无错误

---

##### 任务 8: 物业管理员仪表盘 (`/property-manager`) → property-agent

**分配负责: property 模块组**

**核心方向：**

- 这是改动最大的页面，因为它现在是空壳。但不要一下子全部重写——先拿数据，再渲染。
- 用 `fetch` 调 `/api/tickets` 获取全部工单数据（请物业管理员角色是否有权限调所有工单的接口，如果没有需要和 API 同学商量或在 `page.tsx` 内做前端聚合）。
- 统计卡片显示：待处理数（submitted）、进行中数（dispatched + doing）、已完成数（completed + paid）、本月费用总计、满意度率（从 feedback 数据算）。
- "近期工单"列表取最近 5 条，每一条显示：标题、状态标签（彩色 pill）、负责人、创建时间。每条带一个"查看详情"按钮，点击后跳转到 `/ticket-center`。
- 快捷入口：两个卡片分别放"资产管理"和"工单中心"的链接。
- 页面整体保持仪表盘风格，用网格布局，上面一排统计卡片，下面两列分别是近期工单和快捷入口。

**验收标准：**
- [ ] 所有硬编码 0 值替换为真实数据
- [ ] 5 个统计卡片数值正确
- [ ] 近 5 条工单列表可用
- [ ] 快捷入口可点击跳转
- [ ] TypeScript 编译无错误

---

### 全局验收要求

所有 Agent 完成后，做以下检查：

1. `npm run build` 无 error
2. 每个页面的 AuthGuard 没有被破坏，登录保护正常工作
3. 所有 toast 提示位置一致（右下角），不会飞得到处都是
4. 没有新增 console.error / console.log
5. 没有引入新的 npm 依赖（除非绝对必要且获得了批准）

---

## 决策记录

- **2026-06-05**: Task 1 (Toast) 验收通过，解除 Task 2-8 的所有依赖阻塞。第二阶段启动。
- **2026-06-05**: 明确各页面优化遵循"最小改动"原则——在现有页面结构上叠加功能，不做大规模重构。
- **2026-06-05**: Task 2 (住户页) 实现完成，resident-agent 提交验收。改动 5 个文件，测试 3/3 通过，等待高管批准。

---

## 风险和阻塞项

- **低风险**: 任务 7 的 CSV 导出需要确认日期格式和编码（中文 CSV 需 BOM 头防止 Excel 乱码）
- **低风险**: 任务 8 的数据聚合，如果 `/api/tickets` 没有物业管理员权限，需要等 API 同学开放接口
- **低风险**: 任务 3 的表单独立化属于 bug 修复性质，优先级略高于其他任务
- **已解决**: 任务 8 的 `"paid"` 不是 `TicketStatus` 是 `PaymentStatus`，property-agent 自行发现并修复了类型引用问题

---

## 第二轮交付总结 (2026-06-05 傍晚 — 6 Agent 并行交付)

### 各 Agent 评判

#### dispatch-agent — ✅ 通过，无改动

审查后发现调度员页的 4 项需求全部已在代码中实现（待/已调度分区、重新调度按钮、独立表单状态、Toast 反馈）。正确识别"无需改动"并报告，没有瞎改代码。

#### technician-agent — ✅ 通过，小幅修复

4/5 需求已就绪。只修复了费用验证逻辑：把原来的两步确认（点第一次弹琥珀条、点第二次才提交）改为严格验证——`materialCost + laborCost <= 0` 直接 toast.error 拦截，明确要求至少一项费用大于 0。清理了废弃的 `confirmZeroCostId` 状态。

#### feedback-agent — ✅ 通过，全面覆盖

改动 `feedback-center/page.tsx`：
- `handleFeedback` 加了 `window.confirm()` 确认弹窗（已解决/未解决各有文案）
- Toast 文案改为中文引导语（"感谢评价，工单已完成"/"维修人员将重新处理"）
- "查看全部" `<span>` 改为 `<Link href="/ticket-center">`
- 新增 `returningTickets` 状态组，退回工单显示"维修人员处理中"蓝色标签，隐藏评价按钮

#### finance-agent — ✅ 通过，实现扎实

改动 `finance-center/page.tsx` + `globals.css`：
- 自写 `ConfirmDialog` 组件（遮罩+弹窗），单笔和批量支付都用它做二次确认
- Toast 带工单 ID：`"工单 #[id] 已标记为已支付"`
- 批量支付按钮带未支付总额橙色高亮，遍历调用 PATCH 并统计成功/失败
- 工单标题可点击，内联展开（描述+费用明细+状态时间线），带 fade-in 动画
- 总结区未支付总额 orange bold 高亮

#### ticket-center-agent — ✅ 通过，改动最大

改动 3 个文件（`ticket-filters.tsx`、`ticket-center/page.tsx`、`ticket-detail-dialog.tsx`）：
- TicketFilters 新增开始/结束日期两个 `input[type=date]`，筛选用 createdAt 判断
- 详情弹窗做动态跳转按钮：submitted→调度中心、dispatched/doing→技师门户、waiting_feedback→反馈中心、completed/done/cancelled→无按钮。`paid` 是 PaymentStatus 不是 TicketStatus，不会出现在按钮判断中
- 弹窗内状态时间线（圆点+虚线，active/inactive 样式区分）
- CSV 导出：BOM 头防 Excel 乱码，escapeCsv 转义双引号，Blob 下载，toast 反馈

**复审修 (2026-06-05 下午)**：3 处修复
- `isOverdue` 前只排除 `done`，补上 `waiting_feedback/completed/cancelled`
- `buildTimeline` if/else 两分支做一样的事，合并为 `statusIndex >= 3`
- 导出按钮从 page.tsx 外层 flex 移到 TicketFilters 内部，消灭双 flex 嵌套

#### property-agent — ✅ 通过，空壳重建

改动 `property-manager/page.tsx`：
- 从 `/api/tickets` 拉真实数据，loading 状态"..."兜底
- 5 个统计卡片动态计算（待处理/进行中/已完成/本月费用/满意度）
- 近期 5 条工单列表，带状态彩色 pill 和"查看详情"链接
- 快捷入口卡片（资产管理/工单中心），hover 高亮效果
- 主动发现并修复 `"paid"` 不是 `TicketStatus` 的类型问题

### 项目当前状态

| 指标 | 值 |
|------|-----|
| 任务完成率 | 8/8 (100%) |
| TypeScript 新增错误 | 0 |
| AuthGuard 破坏 | 0 |
| 新 npm 依赖 | 0 |

### 待办

- [x] `npm run build` 全量验收通过 — 21 条路由全部编译成功，零错误
- [ ] 各角色逐页手动走通完整流程
- [x] resident-agent 任务 2 验收通过：修复了"去评价"按钮从 `<a>` 改为 `<Link>`（SPA 导航），其余实现完好

---

## 高管 2 号 验收记录 (2026-06-05)

### 任务 5 — 反馈中心 (feedback-agent) — 验收结果：有条件通过

**6/6 测试通过，零 TS 错误，核心功能全达标。** 但发现一个测试质量缺陷需要修复：

**缺陷：测试 mock 角色类型不匹配**

- **文件**：`src/__tests__/modules/feedback-center/feedback.test.tsx:14`
- **问题**：mock 用户角色写的是 `role: "submitter"`，但页面中 `useRequireAuth("resident")` 要求的是 `"resident"`
- **原因**：`"submitter"` 不是合法的 `UserRole`（合法值是 `resident` / `property_manager` / `dispatcher` / `technician` / `finance_staff`），TS 编译过是因为 mock 绕过了真实类型检查
- **风险**：当前测试通过是因为 mock 的 `useRequireAuth` 直接返回对象不做校验。但如果未来 mock 改为模拟真实守卫逻辑，这个测试会失败
- **修复要求**：把 `role: "submitter"` 改为 `role: "resident"`，确保 mock 数据与页面守卫声明一致

---

### 任务 7 — 工单中心 (ticket-center-agent) — 验收结果：有条件通过

**4/4 测试通过，零 TS 错误，日期筛选/动态跳转/时间线/CSV 导出全达标。** 发现两个缺陷需要修复：

**缺陷 1：`done` 状态缺少跳转入口**

- **文件**：`src/components/ticket-detail-dialog.tsx:73-85`
- **问题**：`getNavButton()` 的 switch 没有覆盖 `done` 状态，落到了 `default: return null`，导致 `done` 状态工单没有任何跳转按钮
- **分析**：`done` 是技师标记完成但未被 review 的中间状态。工单中心是所有角色的总览页，用户看到 `done` 状态的工单应该被引导去反馈中心确认
- **修复要求**：在 switch 中增加 `case "done": return { label: "前往反馈中心确认", href: "/feedback-center" };`，放在 `case "waiting_feedback"` 之前

**缺陷 2：状态时间线未兼容 `cancelled` 状态**

- **文件**：`src/components/ticket-detail-dialog.tsx:23-30`
- **问题**：`buildTimeline` 的 `statusOrder` 数组不包含 `cancelled`（任务 2 新增的状态），导致 `statusOrder.indexOf("cancelled")` 返回 `-1`，时间线将只显示"创建工单"一条，其余全部 inactive
- **修复要求**：在 `statusOrder` 数组末尾追加 `"cancelled"`，并添加对应的 timeline 事件 label（例如 "已撤销"）

---

### 给 feedback-agent 和 ticket-center-agent 的指令

> 请各自查看上面自己任务的缺陷描述，直接修复对应的测试文件/组件文件。修复后提交并告诉我。改动要最小化，只改缺陷相关行，不顺手重构。
