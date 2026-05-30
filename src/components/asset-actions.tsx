"use client";

import type { Asset } from "@/lib/types";
import { ASSET_STATUS_TRANSITIONS } from "@/lib/asset-constants";

interface AssetActionsProps {
  asset: Asset;
  onStatusChange: (id: string, newStatus: string) => void;
  onDelete: (id: string) => void;
}

export function AssetActions({ asset, onStatusChange, onDelete }: AssetActionsProps) {
  const transitions = ASSET_STATUS_TRANSITIONS[asset.status] || [];

  return (
    <div className="flex items-center gap-2 flex-wrap">
      {transitions.map((t) => (
        <button
          key={t.target}
          onClick={() => onStatusChange(asset.id, t.target)}
          className={`rounded-md text-white px-3 py-1 text-xs font-medium transition-colors ${t.color}`}
        >
          {t.label}
        </button>
      ))}
      {asset.status !== "retired" && (
        <button
          onClick={() => onStatusChange(asset.id, "retired")}
          className="rounded-md bg-gray-400 text-white px-3 py-1 text-xs font-medium hover:bg-gray-500 transition-colors"
        >
          报废
        </button>
      )}
      <button
        onClick={() => onDelete(asset.id)}
        className="rounded-md border border-border text-muted-foreground px-3 py-1 text-xs font-medium hover:text-red-600 hover:border-red-300 transition-colors"
      >
        删除
      </button>
    </div>
  );
}
