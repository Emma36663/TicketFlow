import { getTicketById } from "@/lib/data";
import TechnicianDetailActions from "@/components/technician-detail-actions";
import { TicketCard } from "@/components/ticket-card";

interface Props {
  params: { id: string };
}

export default function TechnicianDetailPage({ params }: Props) {
  const ticket = getTicketById(params.id);
  if (!ticket) return <p className="text-red-600">未找到工单。</p>;

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-semibold">工单详情</h1>
      <TicketCard ticket={ticket} />

      <div className="rounded-lg border border-border bg-card p-4">
        <h2 className="font-medium">维修记录</h2>
        <p className="mt-2">材料费用: ￥{ticket.materialCost ?? 0}</p>
        <p>人工费用: ￥{ticket.laborCost ?? 0}</p>
        <div className="mt-4">
          <TechnicianDetailActions ticket={ticket} />
        </div>
      </div>
    </div>
  );
}
