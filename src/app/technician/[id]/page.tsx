import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { getTicketById } from "@/lib/data";
import { getUserById } from "@/lib/user-data";
import TechnicianDetailActions from "@/components/technician-detail-actions";
import { TicketCard } from "@/components/ticket-card";

interface Props {
  params: { id: string };
}

export default async function TechnicianDetailPage({ params }: Props) {
  const { id } = await params;
  const sessionCookie = await cookies();
  const sessionId = sessionCookie.get("tf_session")?.value;
  const user = sessionId ? getUserById(sessionId) : null;

  if (!user) {
    redirect("/login");
  }
  if (user.role !== "technician") {
    redirect("/login");
  }

  const ticket = getTicketById(id);

  if (!ticket) {
    return <p className="text-red-600">未找到工单。</p>;
  }
  if (ticket.assigneeId !== user.id) {
    return <p className="text-red-600">该工单未指派给你。</p>;
  }

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-semibold">工单详情</h1>
      <TicketCard ticket={ticket} />

      <div className="rounded-lg border border-border bg-card p-4">
        <h2 className="font-medium">维修记录</h2>
        <p className="mt-2">材料费用: ￥{ticket.materialCost ?? 0}</p>
        <p>人工费用: ￥{ticket.laborCost ?? 0}</p>
        <div className="mt-4">
          <TechnicianDetailActions ticket={ticket} displayName={user.displayName} />
        </div>

        <div className="mt-6">
          <h3 className="font-medium">历史记录</h3>
          {(!ticket.notes || ticket.notes.length === 0) ? (
            <p className="mt-2 text-sm text-muted-foreground">暂无记录。</p>
          ) : (
            <ul className="mt-2 space-y-2 text-sm">
              {ticket.notes.map((n) => (
                <li key={n.createdAt} className="rounded-md border border-border bg-background p-2">
                  <div className="text-xs text-muted-foreground">{n.author} · {new Date(n.createdAt).toLocaleString("zh-CN")}</div>
                  <div className="mt-1">{n.text}</div>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}
