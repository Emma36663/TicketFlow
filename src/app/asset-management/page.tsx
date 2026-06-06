"use client";

import { useState, useEffect, useCallback, useMemo } from "react";
import { useRequireAuth } from "@/components/session-provider";
import { useToast } from "@/components/toast";
import { AssetCard } from "@/components/asset-card";
import { AssetActions } from "@/components/asset-actions";
import { AssetForm } from "@/components/asset-form";
import {
  ASSET_STATUS_LABELS,
  ASSET_STATUS_COLORS,
  ASSET_TYPE_LABELS,
} from "@/lib/asset-constants";
import type { Asset } from "@/lib/types";

export default function AssetManagementPage() {
  const { user, loading } = useRequireAuth("property_manager");
  const toast = useToast();
  const [assets, setAssets] = useState<Asset[]>([]);
  const [error, setError] = useState("");
  const [formError, setFormError] = useState("");
  const [typeFilter, setTypeFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState("");

  const fetchAssets = useCallback(async (type?: string, status?: string) => {
    try {
      const params = new URLSearchParams();
      if (type) params.set("type", type);
      if (status) params.set("status", status);
      const query = params.toString();
      const url = `/api/assets${query ? `?${query}` : ""}`;
      const res = await fetch(url);
      if (res.ok) {
        setAssets(await res.json());
      }
    } catch {
      setError("获取资产列表失败");
    }
  }, []);

  useEffect(() => {
    if (!loading && user) {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- fetch data on auth
      fetchAssets(typeFilter, statusFilter);
    }
  }, [loading, user, fetchAssets, typeFilter, statusFilter]);

  const stats = useMemo(() => {
    return {
      total: assets.length,
      normal: assets.filter((a) => a.status === "normal").length,
      maintenance: assets.filter((a) => a.status === "maintenance").length,
      fault: assets.filter((a) => a.status === "fault").length,
      retired: assets.filter((a) => a.status === "retired").length,
    };
  }, [assets]);

  async function handleStatusChange(id: string, newStatus: string) {
    const patch: Record<string, string> = { status: newStatus };
    if (newStatus === "maintenance" || newStatus === "normal") {
      patch.lastMaintenanceDate = new Date().toISOString().split("T")[0];
    }
    const res = await fetch(`/api/assets/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(patch),
    });
    if (res.ok) {
      toast.info("资产状态已更新");
      fetchAssets(typeFilter, statusFilter);
    } else {
      toast.error("状态更新失败");
    }
  }

  async function handleDelete(id: string) {
    if (!confirm("确认删除该资产？")) return;
    const res = await fetch(`/api/assets/${id}`, { method: "DELETE" });
    if (res.ok) {
      toast.info("资产已删除");
      fetchAssets(typeFilter, statusFilter);
    } else {
      toast.error("删除失败");
    }
  }

  async function handleCreateAsset(data: {
    name: string;
    type: string;
    location: string;
    status: string;
    nextMaintenanceDate: string;
  }) {
    setFormError("");
    const res = await fetch("/api/assets", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });
    if (res.ok) {
      toast.success("资产创建成功");
      fetchAssets(typeFilter, statusFilter);
    } else {
      const result = await res.json();
      setFormError(result.error || "创建失败");
      toast.error(result.error || "创建失败");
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
    <div className="mx-auto max-w-3xl px-4 py-8">
      <div className="mb-6">
        <h1 className="text-2xl font-bold">资产管理</h1>
        <p className="text-sm text-muted-foreground">
          当前身份: {user.displayName} — 管理物业设备资产，跟踪维护计划
        </p>
      </div>

      {error && (
        <div className="mb-4 rounded-md bg-red-50 border border-red-200 p-3 text-sm text-red-700">
          {error}
        </div>
      )}

      {/* Summary stats */}
      <div className="mb-6 grid grid-cols-5 gap-3">
        {[
          { label: "全部", count: stats.total, colorClass: "text-blue-700" },
          ...Object.entries(ASSET_STATUS_LABELS).map(([key, label]) => ({
            label,
            count: stats[key as keyof typeof stats],
            colorClass: ASSET_STATUS_COLORS[key]?.split(" ").pop() || "text-muted-foreground",
          })),
        ].map((s) => (
          <div
            key={s.label}
            className="rounded-lg border border-border bg-card p-3 text-center"
          >
            <div className={`text-lg font-bold ${s.colorClass}`}>{s.count}</div>
            <div className="text-xs text-muted-foreground">{s.label}</div>
          </div>
        ))}
      </div>

      {/* Filters */}
      <div className="mb-4 flex items-center gap-3">
        <select
          value={typeFilter}
          onChange={(e) => setTypeFilter(e.target.value)}
          className="rounded-md border border-border bg-background px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
        >
          <option value="">全部类型</option>
          {Object.entries(ASSET_TYPE_LABELS).map(([value, label]) => (
            <option key={value} value={value}>
              {label}
            </option>
          ))}
        </select>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="rounded-md border border-border bg-background px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
        >
          <option value="">全部状态</option>
          {Object.entries(ASSET_STATUS_LABELS).map(([value, label]) => (
            <option key={value} value={value}>
              {label}
            </option>
          ))}
        </select>
      </div>

      {/* Asset list */}
      <div className="mb-6">
        <h2 className="text-lg font-semibold mb-3">
          资产清单 ({assets.length})
        </h2>
        {assets.length === 0 ? (
          <div className="rounded-lg border border-dashed border-border p-8 text-center text-muted-foreground">
            暂无资产数据
          </div>
        ) : (
          <div className="space-y-3">
            {assets.map((asset) => (
              <AssetCard
                key={asset.id}
                asset={asset}
                actions={
                  <AssetActions
                    asset={asset}
                    onStatusChange={handleStatusChange}
                    onDelete={handleDelete}
                  />
                }
              />
            ))}
          </div>
        )}
      </div>

      {/* Add asset form */}
      <div>
        <h2 className="text-lg font-semibold mb-3">添加资产</h2>
        <AssetForm onSubmit={handleCreateAsset} error={formError} />
      </div>
    </div>
  );
}
