import { cookies } from "next/headers";
import Link from "next/link";
import { getTickets } from "@/lib/data";
import { getUserById } from "@/lib/user-data";
import { TicketCard } from "@/components/ticket-card";
import TechnicianActions from "@/components/technician-actions";

export default async function TechnicianPage() {
  const sessionCookie = await cookies();
  const sessionId = sessionCookie.get("tf_session")?.value;
  const user = sessionId ? getUserById(sessionId) : null;
  const tickets = getTickets();
  const myTickets = user
    ? tickets.filter((t) => t.assigneeId === user.id && (t.status === "dispatched" || t.status === "doing"))
    : [];

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-semibold">Technician Portal</h1>

      {!user ? (
        <p className="text-muted-foreground">请先登录以查看指派给你的工单。</p>
      ) : myTickets.length === 0 ? (
        <p className="text-muted-foreground">当前没有待处理的工单。</p>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {myTickets.map((ticket) => (
            <TicketCard
              key={ticket.id}
              ticket={ticket}
              actions={
                <div className="flex flex-col gap-2">
                  <div className="flex items-center justify-between gap-2">
                    <Link
                      href={`/technician/${ticket.id}`}
                      className="inline-flex items-center justify-center rounded-md border border-border px-3 py-2 text-sm hover:bg-muted"
                    >
                      查看详情
                    </Link>
                    <TechnicianActions ticket={ticket} />
                  </div>
                </div>
              }
            />
          ))}
        </div>
      )}
    </div>
  );
}
