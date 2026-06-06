"use client";

import type { Material } from "@/lib/types";
import {
  MATERIAL_CATEGORY_LABELS,
} from "@/lib/material-constants";

interface MaterialCardProps {
  material: Material;
  actions?: React.ReactNode;
}

export function MaterialCard({ material, actions }: MaterialCardProps) {
  const isLowStock = material.quantity <= material.minStock;
  const stockColor = material.quantity === 0
    ? "bg-red-100 text-red-800"
    : isLowStock
    ? "bg-yellow-100 text-yellow-800"
    : "bg-green-100 text-green-800";

  return (
    <div className="rounded-lg border border-border bg-card p-4">
      <div className="flex items-start justify-between gap-3">
        <div className="flex-1 min-w-0">
          <h3 className="font-medium truncate">{material.name}</h3>
          <div className="mt-1 flex items-center gap-2 text-xs text-muted-foreground">
            <span>{MATERIAL_CATEGORY_LABELS[material.category] || material.category}</span>
            <span>·</span>
            <span>库位: {material.location || "未指定"}</span>
          </div>
        </div>
        <div className="flex gap-2 shrink-0">
          <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${stockColor}`}>
            {material.quantity} {material.unit}
            {isLowStock && " ⚠"}
          </span>
          <span className="inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium bg-blue-50 text-blue-700">
            ¥{material.unitPrice}/{material.unit}
          </span>
        </div>
      </div>

      <div className="mt-3 flex items-center justify-between text-xs text-muted-foreground">
        <div className="flex gap-4">
          <span>库存价值: ¥{(material.quantity * material.unitPrice).toLocaleString()}</span>
          <span>最低库存: {material.minStock} {material.unit}</span>
        </div>
      </div>

      {actions && (
        <div className="mt-3 pt-3 border-t border-border">{actions}</div>
      )}
    </div>
  );
}
