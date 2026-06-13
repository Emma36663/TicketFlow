"use client";

import { useState, useEffect, useCallback, useMemo } from "react";
import { useRequireAuth } from "@/components/session-provider";
import { useToast } from "@/components/toast";
import { MaterialCard } from "@/components/material-card";
import { MaterialForm } from "@/components/material-form";
import { RecordForm } from "@/components/record-form";
import {
  MATERIAL_CATEGORY_LABELS,
  RECORD_TYPE_LABELS,
  RECORD_TYPE_COLORS,
} from "@/lib/material-constants";
import type { Material, MaterialRecord } from "@/lib/types";

type Tab = "inventory" | "inbound" | "outbound" | "records";

const TABS: { key: Tab; label: string }[] = [
  { key: "inventory", label: "库存管理" },
  { key: "inbound", label: "入库" },
  { key: "outbound", label: "出库" },
  { key: "records", label: "出入库记录" },
];

export default function WarehousePage() {
  const { user, loading } = useRequireAuth(["warehouse_manager", "property_manager"]);
  const toast = useToast();

  const [materials, setMaterials] = useState<Material[]>([]);
  const [records, setRecords] = useState<MaterialRecord[]>([]);
  const [activeTab, setActiveTab] = useState<Tab>("inventory");
  const [categoryFilter, setCategoryFilter] = useState("");
  const [keywordFilter, setKeywordFilter] = useState("");
  const [formError, setFormError] = useState("");

  const fetchMaterials = useCallback(async () => {
    try {
      const res = await fetch("/api/materials");
      if (res.ok) setMaterials(await res.json());
    } catch {
      // ignore
    }
  }, []);

  const fetchRecords = useCallback(async () => {
    try {
      const res = await fetch("/api/material-records");
      if (res.ok) setRecords(await res.json());
    } catch {
      // ignore
    }
  }, []);

  useEffect(() => {
    if (!loading && user) {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- fetch data on auth
      fetchMaterials();
       
      fetchRecords();
    }
  }, [loading, user, fetchMaterials, fetchRecords]);

  const filteredMaterials = useMemo(() => {
    return materials.filter((m) => {
      if (categoryFilter && m.category !== categoryFilter) return false;
      if (
        keywordFilter &&
        !m.name.toLowerCase().includes(keywordFilter.toLowerCase()) &&
        !m.location.toLowerCase().includes(keywordFilter.toLowerCase())
      )
        return false;
      return true;
    });
  }, [materials, categoryFilter, keywordFilter]);

  const stats = useMemo(() => {
    const total = materials.length;
    const lowStock = materials.filter((m) => m.quantity <= m.minStock).length;
    const totalValue = materials.reduce(
      (sum, m) => sum + m.quantity * m.unitPrice,
      0
    );
    const todayStr = new Date().toISOString().split("T")[0];
    const todayInbound = records
      .filter((r) => r.type === "inbound" && r.createdAt.startsWith(todayStr))
      .reduce((sum, r) => sum + r.totalCost, 0);
    const todayOutbound = records
      .filter((r) => r.type === "outbound" && r.createdAt.startsWith(todayStr))
      .reduce((sum, r) => sum + r.totalCost, 0);
    const linkedCount = records.filter(
      (r) => r.type === "outbound" && r.ticketId
    ).length;
    return {
      total,
      lowStock,
      totalValue,
      todayInbound,
      todayOutbound,
      linkedCount,
    };
  }, [materials, records]);

  async function handleCreateMaterial(data: {
    name: string;
    category: string;
    unit: string;
    quantity: number;
    unitPrice: number;
    minStock: number;
    location: string;
  }) {
    setFormError("");
    const res = await fetch("/api/materials", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });
    if (res.ok) {
      toast.success("材料添加成功");
      fetchMaterials();
    } else {
      const result = await res.json();
      setFormError(result.error || "添加失败");
      toast.error(result.error || "添加失败");
    }
  }

  async function handleDeleteMaterial(id: string) {
    if (!confirm("确认删除该材料？")) return;
    const res = await fetch(`/api/materials/${id}`, { method: "DELETE" });
    if (res.ok) {
      toast.info("材料已删除");
      fetchMaterials();
    } else {
      toast.error("删除失败");
    }
  }

  async function handleRecord(data: {
    materialId: string;
    type: "inbound" | "outbound";
    quantity: number;
    ticketId?: string;
    remark: string;
  }) {
    setFormError("");
    const res = await fetch("/api/material-records", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });
    if (res.ok) {
      const record = await res.json();
      if (data.type === "outbound" && data.ticketId) {
        toast.success(
          `出库成功，材料费用 ¥${record.totalCost} 已更新到工单`
        );
      } else {
        toast.success(`${RECORD_TYPE_LABELS[data.type]}成功`);
      }
      fetchMaterials();
      fetchRecords();
    } else {
      const result = await res.json();
      setFormError(result.error || "操作失败");
      toast.error(result.error || "操作失败");
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh] text-muted-foreground">
        加载中...
      </div>
    );
  }

  if (!user) return null;

  return (
    <div className="mx-auto max-w-4xl px-4 py-8">
      <div className="mb-6">
        <h1 className="text-2xl font-bold">仓库管理</h1>
        <p className="text-sm text-muted-foreground mt-1">
          当前身份: {user.displayName} — 管理维修材料出入库
        </p>
      </div>

      {/* Summary stats */}
      <div className="mb-6 grid grid-cols-3 sm:grid-cols-6 gap-3">
        <div className="rounded-lg border border-border bg-card p-3 text-center">
          <div className="text-lg font-bold text-blue-700">{stats.total}</div>
          <div className="text-xs text-muted-foreground">材料种类</div>
        </div>
        <div className="rounded-lg border border-border bg-card p-3 text-center">
          <div className={`text-lg font-bold ${stats.lowStock > 0 ? "text-red-600" : "text-green-600"}`}>
            {stats.lowStock}
          </div>
          <div className="text-xs text-muted-foreground">低库存预警</div>
        </div>
        <div className="rounded-lg border border-border bg-card p-3 text-center">
          <div className="text-lg font-bold text-blue-700">
            ¥{stats.totalValue.toLocaleString()}
          </div>
          <div className="text-xs text-muted-foreground">库存总值</div>
        </div>
        <div className="rounded-lg border border-border bg-card p-3 text-center">
          <div className="text-lg font-bold text-green-700">
            ¥{stats.todayInbound.toLocaleString()}
          </div>
          <div className="text-xs text-muted-foreground">今日入库</div>
        </div>
        <div className="rounded-lg border border-border bg-card p-3 text-center">
          <div className="text-lg font-bold text-orange-700">
            ¥{stats.todayOutbound.toLocaleString()}
          </div>
          <div className="text-xs text-muted-foreground">今日出库</div>
        </div>
        <div className="rounded-lg border border-border bg-card p-3 text-center">
          <div className="text-lg font-bold text-purple-700">{stats.linkedCount}</div>
          <div className="text-xs text-muted-foreground">工单关联</div>
        </div>
      </div>

      {/* Tabs */}
      <div className="mb-4 flex gap-1 border-b border-border">
        {TABS.map((tab) => (
          <button
            key={tab.key}
            onClick={() => setActiveTab(tab.key)}
            className={`px-4 py-2 text-sm font-medium transition-colors border-b-2 -mb-[1px] ${
              activeTab === tab.key
                ? "border-primary text-primary"
                : "border-transparent text-muted-foreground hover:text-foreground"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Inventory Tab */}
      {activeTab === "inventory" && (
        <>
          <div className="mb-4 flex items-center gap-3">
            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="rounded-md border border-border bg-background px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
            >
              <option value="">全部分类</option>
              {Object.entries(MATERIAL_CATEGORY_LABELS).map(([value, label]) => (
                <option key={value} value={value}>{label}</option>
              ))}
            </select>
            <input
              value={keywordFilter}
              onChange={(e) => setKeywordFilter(e.target.value)}
              placeholder="搜索名称或库位..."
              className="rounded-md border border-border bg-background px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary flex-1"
            />
            <span className="text-sm text-muted-foreground">
              共 {filteredMaterials.length} 项
            </span>
          </div>

          {filteredMaterials.length === 0 ? (
            <div className="rounded-lg border border-dashed border-border p-8 text-center text-muted-foreground mb-6">
              暂无材料数据
            </div>
          ) : (
            <div className="space-y-3 mb-6">
              {filteredMaterials.map((material) => (
                <MaterialCard
                  key={material.id}
                  material={material}
                  actions={
                    <div className="flex justify-end">
                      <button
                        onClick={() => handleDeleteMaterial(material.id)}
                        className="rounded-md border border-red-200 text-red-600 px-3 py-1 text-xs hover:bg-red-50 transition-colors"
                      >
                        删除
                      </button>
                    </div>
                  }
                />
              ))}
            </div>
          )}

          <div>
            <h2 className="text-lg font-semibold mb-3">添加新材料</h2>
            <MaterialForm onSubmit={handleCreateMaterial} error={formError} />
          </div>
        </>
      )}

      {/* Inbound Tab */}
      {activeTab === "inbound" && (
        <div>
          <h2 className="text-lg font-semibold mb-3">材料入库</h2>
          <p className="text-sm text-muted-foreground mb-4">
            选择材料并输入入库数量，系统会自动更新库存
          </p>
          <RecordForm
            materials={materials}
            type="inbound"
            onSubmit={handleRecord}
            error={formError}
          />
        </div>
      )}

      {/* Outbound Tab */}
      {activeTab === "outbound" && (
        <div>
          <h2 className="text-lg font-semibold mb-3">材料出库</h2>
          <p className="text-sm text-muted-foreground mb-4">
            出库材料可关联维修工单，材料费用将自动传递到财务模块
          </p>
          <RecordForm
            materials={materials}
            type="outbound"
            onSubmit={handleRecord}
            error={formError}
          />
        </div>
      )}

      {/* Records Tab */}
      {activeTab === "records" && (
        <div>
          <h2 className="text-lg font-semibold mb-3">出入库记录</h2>
          {records.length === 0 ? (
            <div className="rounded-lg border border-dashed border-border p-8 text-center text-muted-foreground">
              暂无记录
            </div>
          ) : (
            <div className="space-y-2">
              {records.map((r) => (
                <div
                  key={r.id}
                  className="rounded-lg border border-border bg-card p-3 flex items-center justify-between gap-3"
                >
                  <div className="flex-1 min-w-0">
                    <span className="text-sm font-medium">{r.materialName}</span>
                    <span className="text-xs text-muted-foreground ml-2">
                      {r.quantity} × ¥{r.unitPrice} = ¥{r.totalCost}
                    </span>
                    {r.ticketId && (
                      <span className="text-xs text-purple-600 ml-2">
                        关联工单: {r.ticketId.slice(-6)}
                      </span>
                    )}
                    {r.remark && (
                      <span className="text-xs text-muted-foreground ml-2">
                        &ldquo;{r.remark}&rdquo;
                      </span>
                    )}
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <span
                      className={`inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium ${RECORD_TYPE_COLORS[r.type]}`}
                    >
                      {RECORD_TYPE_LABELS[r.type]}
                    </span>
                    <span className="text-xs text-muted-foreground">
                      {new Date(r.createdAt).toLocaleString("zh-CN")}
                    </span>
                    <span className="text-xs text-muted-foreground">
                      {r.operator}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
