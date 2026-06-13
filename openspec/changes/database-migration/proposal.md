# Change: Phase 2 — SQLite 数据库迁移

**Owner:** #0 (sjc)  
**Date:** 2026-06-13  
**Status:** completed

---

## Goal

将 Phase 1 的 JSON 文件存储（`data/*.json`）迁移到 SQLite 关系数据库，为 Phase 2 统一数据源打基础。

## Scope

- 创建 SQLite 数据库层（`src/lib/db.ts`）
- 重写全部 4 个数据访问模块为 SQL 操作
- 数据库包含 5 张表
- 兼容全部现有 API 接口
- 测试隔离（内存数据库）

## Out of Scope

- 密码加密（Phase 2 后续）
- 数据库迁移工具（如 drizzle/prisma）
- 生产环境 PostgreSQL 迁移（Phase 3）

---

## Acceptance Criteria

- [x] 数据库自动创建（首次运行建表 + 种子数据）
- [x] 用户/工单/资产/物料 CRUD 全部通过原有测试
- [x] 编译 zero error
- [x] 测试 16/16 文件 124/124 全绿
- [x] API 接口行为与 JSON 版本一致

---

## 数据库结构

```
data/app.db (SQLite, WAL 模式)
├── users            (id, username, password, role, display_name, room, phone, address)
├── tickets          (id, title, description, status, priority, ...共 24 个字段)
├── assets           (id, name, type, location, status, maintenance_dates, ...)
├── materials        (id, name, category, unit, quantity, unit_price, min_stock, location)
└── material_records (id, material_id, material_name, type, quantity, prices, ticket_id, ...)
```

## 涉及文件

| 文件 | 改动 | 说明 |
|---|---|---|
| `src/lib/db.ts` | **新增** | SQLite 初始化、建表、种子数据、测试模式 |
| `src/lib/user-data.ts` | 重写 | readFileSync → SQL SELECT/INSERT/UPDATE |
| `src/lib/ticket-data.ts` | 重写 | JSON → SQL，24 字段映射 |
| `src/lib/asset-data.ts` | 重写 | JSON → SQL，8 字段映射 |
| `src/lib/material-data.ts` | 重写 | JSON → SQL，双表 CRUD |
| `src/__tests__/data/data.test.ts` | 重写 | JSON 文件操作 → 内存数据库 |
| `src/__tests__/data/user-data.test.ts` | 重写 | JSON 文件操作 → 内存数据库 |

## Tasks

- [x] 安装 better-sqlite3 + @types/better-sqlite3
- [x] 创建 db.ts（建表 + 种子数据 + setTestDb）
- [x] 重写 user-data.ts
- [x] 重写 ticket-data.ts
- [x] 重写 asset-data.ts
- [x] 重写 material-data.ts
- [x] 更新 data.test.ts 使用内存 DB
- [x] 更新 user-data.test.ts 使用内存 DB
- [x] 编译通过
- [x] 测试 124/124 通过
