"use client";

import { useState, useEffect, useCallback, useMemo } from "react";
import Link from "next/link";
import { ArrowRight, ClipboardList, ArrowRightCircle } from "lucide-react";
import { AuthGuard } from "@/components/auth-guard";
import { TicketCard } from "@/components/ticket-card";
import { TicketFilters } from "@/components/ticket-filters";
import { TicketDetailDialog } from "@/components/ticket-detail-dialog";
import { useToast } from "@/components/toast";
import { STATUS_LABELS, ROLE_LABELS, ROLE_ROUTES } from "@/lib/constants";
import type { Ticket } from "@/lib/types";

const NAV_DESC: Record<string, string> = {
  propertyManager: "管理工单、查看报表、统筹物业运营",
  dispatchCenter: "分配技师、设置优先级",
  technicianPortal: "查看任务、更新进度",
  warehouse: "材料出入库、费用传递",
  feedbackCenter: "评价服务、提交反馈",
  financeCenter: "费用审核、报表统计",
};

export default function TicketCenterPage() {
  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [priorityFilter, setPriorityFilter] = useState("");
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");
  const [selectedTicket, setSelectedTicket] = useState<Ticket | null>(null);
  const [dialogOpen, setDialogOpen] = useState(false);
  const toast = useToast();

  const fetchTickets = useCallback(async () => {
    const res = await fetch("/api/tickets");
    if (res.ok) setTickets(await res.json());
  }, []);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- fetch data on mount
    fetchTickets();
  }, [fetchTickets]);

  // P1: filteredTickets 使用 useMemo 避免重复计算
  const filteredTickets = useMemo(() => {
    return tickets.filter((t) => {
      const matchesSearch =
        !searchQuery ||
        t.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        t.description.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesStatus = !statusFilter || t.status === statusFilter;
      const matchesPriority = !priorityFilter || t.priority === priorityFilter;
      let matchesDateRange = true;
      if (dateFrom || dateTo) {
        const ticketDate = new Date(t.createdAt);
        if (dateFrom && ticketDate < new Date(dateFrom)) matchesDateRange = false;
        if (dateTo) {
          const endOfDay = new Date(dateTo);
          endOfDay.setHours(23, 59, 59, 999);
          if (ticketDate > endOfDay) matchesDateRange = false;
        }
      }
      return matchesSearch && matchesStatus && matchesPriority && matchesDateRange;
    });
  }, [tickets, searchQuery, statusFilter, priorityFilter, dateFrom, dateTo]);

  // P2: NAV_LINKS 从 ROLE_ROUTES 动态生成
  const navLinks = useMemo(() => {
    const links = [
      { role: "property_manager" as const, key: "propertyManager" },
      { role: "dispatcher" as const, key: "dispatchCenter" },
      { role: "technician" as const, key: "technicianPortal" },
      { role: "warehouse_manager" as const, key: "warehouse" },
      { role: "resident" as const, key: "feedbackCenter" },
      { role: "finance_staff" as const, key: "financeCenter" },
    ];
    return links.map(({ role, key }) => ({
      href: ROLE_ROUTES[role],
      label: ROLE_LABELS[role],
      desc: NAV_DESC[key] || "",
    }));
  }, []);

  const handleExportCSV = useCallback(() => {
    try {
      const headers = ["工单ID", "标题", "状态", "创建时间", "处理人", "费用"];
      const rows = filteredTickets.map((t) => {
        const fee = t.materialCost + t.laborCost;
        return [
          t.id,
          t.title,
          STATUS_LABELS[t.status] || t.status,
          t.createdAt,
          t.assignee || "",
          fee.toString(),
        ];
      });
      const BOM = "﻿";
      const escapeCsv = (v: string) => `"${v.replace(/"/g, '""')}"`;
      const csvContent =
        BOM +
        headers.map(escapeCsv).join(",") +
        "\n" +
        rows.map((r) => r.map(escapeCsv).join(",")).join("\n");
      const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `工单导出_${new Date().toISOString().slice(0, 10)}.csv`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      toast.success("CSV 导出成功");
    } catch {
      toast.error("CSV 导出失败");
    }
  }, [filteredTickets, toast]);

  return (
    <AuthGuard>
      <main className="mx-auto max-w-3xl px-4 py-8">
        {/* 页面标题 */}
        <div className="mb-6">
          <h1 className="text-2xl font-bold flex items-center gap-2">
            <ClipboardList className="w-6 h-6" />
            工单中心
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            查看和管理所有工单
          </p>
        </div>

        {/* 搜索和筛选 */}
        <div className="mb-4">
          <TicketFilters
            searchQuery={searchQuery}
            onSearchChange={setSearchQuery}
            statusFilter={statusFilter}
            onStatusChange={setStatusFilter}
            priorityFilter={priorityFilter}
            onPriorityChange={setPriorityFilter}
            dateFrom={dateFrom}
            onDateFromChange={setDateFrom}
            dateTo={dateTo}
            onDateToChange={setDateTo}
            onExport={handleExportCSV}
          />
        </div>

        {/* 结果计数 */}
        <p className="text-sm text-muted-foreground mb-4">
          显示 {filteredTickets.length} / {tickets.length} 条工单
        </p>

        {/* 工单列表 */}
        {filteredTickets.length > 0 ? (
          <div className="space-y-3">
            {filteredTickets
              .slice()
              .reverse()
              .map((ticket) => (
                <TicketCard
                  key={ticket.id}
                  ticket={ticket}
                  actions={
                    <button
                      onClick={() => {
                        setSelectedTicket(ticket);
                        setDialogOpen(true);
                      }}
                      className="inline-flex items-center gap-1 rounded-md bg-primary text-primary-foreground px-4 py-1.5 text-sm font-medium hover:bg-primary/90 transition-colors"
                    >
                      查看详情
                    </button>
                  }
                />
              ))}
          </div>
        ) : (
          <div className="rounded-lg border border-dashed border-border p-8 text-center text-muted-foreground">
            <p className="font-medium">暂无匹配的工单</p>
            <p className="text-sm mt-1">尝试调整搜索条件或筛选条件</p>
          </div>
        )}

        {/* P2: 工作流导航 — 从 ROLE_ROUTES 动态生成 */}
        <div className="mt-12">
          <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
            <ArrowRightCircle className="w-5 h-5" />
            工作流导航
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {navLinks.map((link) => (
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

        {/* 工单详情弹窗 */}
        <TicketDetailDialog
          ticket={selectedTicket}
          open={dialogOpen}
          onOpenChange={setDialogOpen}
        />
      </main>
    </AuthGuard>
  );
}
