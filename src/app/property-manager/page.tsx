"use client";

import { AuthGuard } from "@/components/auth-guard";

export default function PropertyManagerPage() {
  return (
    <AuthGuard role="property_manager">
      {(user) => (
        <div className="mx-auto max-w-3xl px-4 py-8">
          <div className="mb-6">
            <h1 className="text-2xl font-bold">物业管理员工作台</h1>
            <p className="text-sm text-muted-foreground mt-1">
              当前身份: {user.displayName} — 管理工单、查看报表、统筹物业运营
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
            <div className="rounded-lg border border-border bg-card p-6">
              <p className="text-sm text-muted-foreground">待处理工单</p>
              <p className="text-3xl font-bold mt-2">0</p>
            </div>
            <div className="rounded-lg border border-border bg-card p-6">
              <p className="text-sm text-muted-foreground">进行中</p>
              <p className="text-3xl font-bold mt-2">0</p>
            </div>
            <div className="rounded-lg border border-border bg-card p-6">
              <p className="text-sm text-muted-foreground">已完成</p>
              <p className="text-3xl font-bold mt-2">0</p>
            </div>
          </div>

          <div className="rounded-lg border border-dashed border-border p-8 text-center text-muted-foreground">
            物业管理后台 — 功能开发中，敬请期待
          </div>
        </div>
      )}
    </AuthGuard>
  );
}
