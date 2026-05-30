import { getTickets } from "@/lib/data";
import { TicketCard } from "@/components/ticket-card";
import TechnicianActions from "@/components/technician-actions";

export default function TechnicianPage() {
  const tickets = getTickets();
  const myTickets = tickets.filter((t) => t.status === "dispatched" || t.status === "doing");

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-semibold">Technician Portal</h1>

      {myTickets.length === 0 && <p className="text-muted-foreground">当前没有待处理的工单。</p>}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {myTickets.map((ticket) => (
          <TicketCard key={ticket.id} ticket={ticket} actions={<TechnicianActions ticket={ticket} />} />
        ))}
      </div>
    </div>
  );
}
