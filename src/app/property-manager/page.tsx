"use client";

import { useState, useEffect, useMemo } from "react";
import Link from "next/link";
import { ArrowRight, ArrowRightCircle } from "lucide-react";
import { AuthGuard } from "@/components/auth-guard";
import { useToast } from "@/components/toast";
import { STATUS_LABELS, STATUS_COLORS } from "@/lib/ticket-constants";
import type { Ticket } from "@/lib/types";

const WORKFLOW_NAV = [
  {
    href: "/ticket-center",
    label: "工单中心",
    desc: "查看与管理所有维修工单",
  },
  {
    href: "/asset-management",
    label: "资产管理",
    desc: "管理物业设备与资产信息",
  },
  {
    href: "/warehouse",
    label: "仓库管理",
    desc: "查看维修材料与出入库记录",
  },
];

function formatDate(dateStr: string): string {
  return new Date(dateStr).toLocaleDateString("zh-CN", {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  });
}

export default function PropertyManagerPage() {
  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [loading, setLoading] = useState(true);
  const [, setError] = useState<string | null>(null);
  const toast = useToast();

  useEffect(() => {
    fetch("/api/tickets")
      .then((res) => {
        if (!res.ok) throw new Error("加载工单数据失败");
        return res.json();
      })
      .then((data: Ticket[]) => {
        setTickets(data);
        setError(null);
      })
      .catch(() => {
        setError("加载工单数据失败");
        toast.error("加载工单数据失败");
      })
      .finally(() => setLoading(false));
  }, [toast]);

  // Calculate dashboard statistics
  const stats = useMemo(() => {
    const submitted = tickets.filter((t) => t.status === "submitted").length;
    const inProgress = tickets.filter(
      (t) => t.status === "dispatched" || t.status === "doing"
    ).length;
    const completed = tickets.filter(
      (t) => t.status === "completed" && t.paymentStatus === "paid"
    ).length;

    // Monthly cost: sum of materialCost + laborCost for paid tickets
    // created in the current month
    const now = new Date();
    const currentMonth = now.getMonth();
    const currentYear = now.getFullYear();
    const monthlyCost = tickets
      .filter((t) => {
        if (t.paymentStatus !== "paid") return false;
        const d = new Date(t.createdAt);
        return (
          d.getMonth() === currentMonth && d.getFullYear() === currentYear
        );
      })
      .reduce((sum, t) => sum + t.materialCost + t.laborCost, 0);

    // Satisfaction rate: among paid tickets that have a satisfied field
    const paidWithFeedback = tickets.filter(
      (t) => t.paymentStatus === "paid" && t.satisfied !== undefined
    );
    const satisfiedCount = paidWithFeedback.filter(
      (t) => t.satisfied === true
    ).length;
    const satisfactionRate =
      paidWithFeedback.length > 0
        ? Math.round((satisfiedCount / paidWithFeedback.length) * 100)
        : null;

    return { submitted, inProgress, completed, monthlyCost, satisfactionRate };
  }, [tickets]);

  // Most recent 5 tickets
  const recentTickets = useMemo(() => {
    return [...tickets]
      .sort(
        (a, b) =>
          new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      )
      .slice(0, 5);
  }, [tickets]);

  return (
    <AuthGuard role="property_manager">
      {(user) => (
        <div className="mx-auto max-w-6xl px-4 py-8">
          <div className="mb-6">
            <h1 className="text-2xl font-bold">物业管理员工作台</h1>
            <p className="text-sm text-muted-foreground mt-1">
              当前身份: {user.displayName} — 管理工单、查看报表、统筹物业运营
            </p>
          </div>

          {/* Top row: 5 stat cards */}
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4 mb-8">
            <div className="rounded-lg border border-border bg-card p-4">
              <p className="text-sm text-muted-foreground">待处理工单</p>
              <p className="text-3xl font-bold mt-2">
                {loading ? "..." : stats.submitted}
              </p>
            </div>
            <div className="rounded-lg border border-border bg-card p-4">
              <p className="text-sm text-muted-foreground">进行中</p>
              <p className="text-3xl font-bold mt-2">
                {loading ? "..." : stats.inProgress}
              </p>
            </div>
            <div className="rounded-lg border border-border bg-card p-4">
              <p className="text-sm text-muted-foreground">已完成</p>
              <p className="text-3xl font-bold mt-2">
                {loading ? "..." : stats.completed}
              </p>
            </div>
            <div className="rounded-lg border border-border bg-card p-4">
              <p className="text-sm text-muted-foreground">本月费用总计</p>
              <p className="text-2xl font-bold mt-2">
                {loading
                  ? "..."
                  : `¥${stats.monthlyCost.toLocaleString()}`}
              </p>
            </div>
            <div className="rounded-lg border border-border bg-card p-4">
              <p className="text-sm text-muted-foreground">满意度率</p>
              <p className="text-3xl font-bold mt-2">
                {loading
                  ? "..."
                  : stats.satisfactionRate !== null
                  ? `${stats.satisfactionRate}%`
                  : "暂无数据"}
              </p>
            </div>
          </div>

          {/* Bottom row: recent tickets (left) + shortcuts (right) */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Recent tickets — takes 2/3 width */}
            <div className="lg:col-span-2 rounded-lg border border-border bg-card p-6">
              <h2 className="text-lg font-semibold mb-4">近期工单</h2>
              {loading ? (
                <p className="text-sm text-muted-foreground">加载中...</p>
              ) : recentTickets.length === 0 ? (
                <p className="text-sm text-muted-foreground">暂无工单</p>
              ) : (
                <ul className="space-y-3">
                  {recentTickets.map((ticket) => (
                    <li
                      key={ticket.id}
                      className="flex items-center justify-between gap-4 border-b border-border pb-3 last:border-0 last:pb-0"
                    >
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="text-sm font-medium truncate">
                            {ticket.title}
                          </span>
                          <span
                            className={`inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium ${
                              STATUS_COLORS[ticket.status as string] ??
                              "bg-gray-100 text-gray-700"
                            }`}
                          >
                            {STATUS_LABELS[ticket.status as string] ??
                              ticket.status}
                          </span>
                        </div>
                        <p className="text-xs text-muted-foreground mt-1">
                          {ticket.assignee
                            ? `负责人: ${ticket.assignee}`
                            : "未分配"}
                          {" · "}
                          {formatDate(ticket.createdAt)}
                        </p>
                      </div>
                      <Link
                        href="/ticket-center"
                        className="text-sm text-primary hover:underline shrink-0"
                      >
                        查看详情
                      </Link>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            {/* Shortcuts — takes 1/3 width */}
            <div className="flex flex-col gap-4">
              <Link
                href="/asset-management"
                className="rounded-lg border border-border bg-card p-6 hover:border-primary hover:shadow-sm transition-colors group"
              >
                <h3 className="text-lg font-semibold group-hover:text-primary transition-colors">
                  资产管理
                </h3>
                <p className="text-sm text-muted-foreground mt-1">
                  管理物业设备与资产信息
                </p>
                <p className="text-sm text-primary mt-3">前往 →</p>
              </Link>
              <Link
                href="/warehouse"
                className="rounded-lg border border-border bg-card p-6 hover:border-primary hover:shadow-sm transition-colors group"
              >
                <h3 className="text-lg font-semibold group-hover:text-primary transition-colors">
                  仓库管理
                </h3>
                <p className="text-sm text-muted-foreground mt-1">
                  查看维修材料与出入库记录
                </p>
                <p className="text-sm text-primary mt-3">前往 →</p>
              </Link>
              <Link
                href="/ticket-center"
                className="rounded-lg border border-border bg-card p-6 hover:border-primary hover:shadow-sm transition-colors group"
              >
                <h3 className="text-lg font-semibold group-hover:text-primary transition-colors">
                  工单中心
                </h3>
                <p className="text-sm text-muted-foreground mt-1">
                  查看与管理所有维修工单
                </p>
                <p className="text-sm text-primary mt-3">前往 →</p>
              </Link>
            </div>
          </div>

          {/* 工作流导航 */}
          <div className="mt-10">
            <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
              <ArrowRightCircle className="w-5 h-5" />
              工作流导航
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {WORKFLOW_NAV.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  className="rounded-lg border border-border bg-card p-4 hover:border-primary/50 hover:shadow-sm transition-all group"
                >
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="font-medium group-hover:text-primary transition-colors">
                        {link.label}
                      </p>
                      <p className="text-xs text-muted-foreground mt-0.5">
                        {link.desc}
                      </p>
                    </div>
                    <ArrowRight className="w-4 h-4 text-muted-foreground group-hover:text-primary transition-colors" />
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </div>
      )}
    </AuthGuard>
  );
}
