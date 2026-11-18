import Link from "next/link";
import { LifeBuoy } from "lucide-react";
import { requireUser } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import { SupportTicket } from "@/models/SupportTicket";
import { StatusBadge, Badge } from "@/components/ui/Badge";
import { EmptyState } from "@/components/ui/Pagination";
import { NewTicketForm } from "@/components/dashboard/NewTicketForm";
import { formatDate, truncate } from "@/lib/utils";

const PRIORITY_TONES: Record<string, "neutral" | "info" | "warning" | "danger"> =
  {
    low: "neutral",
    medium: "info",
    high: "warning",
    urgent: "danger",
  };

export default async function TicketsPage() {
  const user = await requireUser();
  await connectDB();
  const tickets = await SupportTicket.find({ user: user._id })
    .sort({ lastReplyAt: -1 })
    .lean();

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-display text-xl font-bold text-navy-900">
            Support tickets
          </h2>
          <p className="mt-1 text-sm text-navy-500">
            Track your conversations with our support team.
          </p>
        </div>
        <NewTicketForm />
      </div>

      {tickets.length === 0 ? (
        <EmptyState
          title="No support tickets"
          message="Need a hand? Open a ticket and our team will respond promptly."
          icon={LifeBuoy}
          action={<NewTicketForm />}
        />
      ) : (
        <div className="space-y-3">
          {tickets.map((ticket) => {
            const lastMessage =
              ticket.messages[ticket.messages.length - 1]?.message ?? "";
            return (
              <Link
                key={ticket._id.toString()}
                href={`/dashboard/tickets/${ticket._id}`}
                className="card block p-5 transition hover:shadow-card"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="min-w-0">
                    <h3 className="font-semibold text-navy-900">
                      {ticket.subject}
                    </h3>
                    <p className="mt-1 text-xs text-navy-400">
                      {ticket.ticketNumber} · {ticket.category}
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge tone={PRIORITY_TONES[ticket.priority] || "neutral"}>
                      <span className="capitalize">{ticket.priority}</span>
                    </Badge>
                    <StatusBadge status={ticket.status} />
                  </div>
                </div>
                {lastMessage && (
                  <p className="mt-3 text-sm text-navy-500">
                    {truncate(lastMessage, 140)}
                  </p>
                )}
                <p className="mt-2 text-xs text-navy-400">
                  Last reply {formatDate(ticket.lastReplyAt)}
                </p>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}
