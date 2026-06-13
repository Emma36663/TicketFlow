"use client";

import type { Asset } from "@/lib/types";
import {
  ASSET_STATUS_LABELS,
  ASSET_STATUS_COLORS,
  ASSET_TYPE_LABELS,
} from "@/lib/asset-constants";

interface AssetCardProps {
  asset: Asset;
  actions?: React.ReactNode;
}

export function AssetCard({ asset, actions }: AssetCardProps) {
  const isMaintenanceOverdue =
    asset.nextMaintenanceDate &&
    asset.status !== "maintenance" &&
    asset.status !== "retired" &&
    new Date(asset.nextMaintenanceDate).setHours(0,0,0,0) < new Date().setHours(0,0,0,0);

  return (
    <div className="rounded-lg border border-border bg-card p-4">
      <div className="flex items-start justify-between gap-3">
        <div className="flex-1 min-w-0">
          <h3 className="font-medium truncate">{asset.name}</h3>
          <div className="mt-1 flex items-center gap-2 text-xs text-muted-foreground">
            <span>位置: {asset.location}</span>
          </div>
        </div>
        <div className="flex gap-2 shrink-0">
          <span
            className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${ASSET_STATUS_COLORS[asset.status]}`}
          >
            {ASSET_STATUS_LABELS[asset.status]}
          </span>
          <span className="inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium bg-blue-50 text-blue-700">
            {ASSET_TYPE_LABELS[asset.type]}
          </span>
        </div>
      </div>

      <div className="mt-3 flex items-center justify-between text-xs text-muted-foreground">
        <div className="flex gap-4">
          <span>
            上次维护:{" "}
            {asset.lastMaintenanceDate
              ? new Date(asset.lastMaintenanceDate).toLocaleDateString("zh-CN")
              : "无记录"}
          </span>
          {asset.nextMaintenanceDate && (
            <span className={isMaintenanceOverdue ? "text-red-600 font-medium" : ""}>
              下次维护: {asset.nextMaintenanceDate}
              {isMaintenanceOverdue ? " (已逾期)" : ""}
            </span>
          )}
        </div>
      </div>

      {actions && (
        <div className="mt-3 pt-3 border-t border-border">{actions}</div>
      )}
    </div>
  );
}
