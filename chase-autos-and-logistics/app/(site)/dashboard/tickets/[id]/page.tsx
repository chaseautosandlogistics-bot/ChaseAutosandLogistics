import Link from "next/link";
import { notFound } from "next/navigation";
import mongoose from "mongoose";
import { ArrowLeft } from "lucide-react";
import { requireUser } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import { SupportTicket } from "@/models/SupportTicket";
import { StatusBadge, Badge } from "@/components/ui/Badge";
import { TicketReplyForm } from "@/components/dashboard/TicketReplyForm";
import { cn, formatDateTime } from "@/lib/utils";

const PRIORITY_TONES: Record<string, "neutral" | "info" | "warning" | "danger"> =
  {
    low: "neutral",
    medium: "info",
    high: "warning",
    urgent: "danger",
  };

export default async function TicketDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const user = await requireUser();
  const { id } = await params;
  if (!mongoose.isValidObjectId(id)) notFound();

  await connectDB();
  const ticket = await SupportTicket.findOne({
    _id: id,
    user: user._id,
  }).lean();
  if (!ticket) notFound();

  return (
    <div className="space-y-6">
      <Link
        href="/dashboard/tickets"
        className="inline-flex items-center gap-2 text-sm font-medium text-navy-500 transition hover:text-navy-900"
      >
        <ArrowLeft className="h-4 w-4" /> Back to tickets
      </Link>

      <div className="card p-6">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h2 className="font-display text-xl font-bold text-navy-900">
              {ticket.subject}
            </h2>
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
      </div>

      <section className="card p-6">
        <h3 className="font-display text-lg font-bold text-navy-900">
          Conversation
        </h3>

        <div className="mt-5 space-y-4">
          {ticket.messages.map((message, index) => {
            const isCustomer = message.authorType === "customer";
            return (
              <div
                key={message._id?.toString() ?? index}
                className={cn(
                  "flex",
                  isCustomer ? "justify-end" : "justify-start"
                )}
              >
                <div
                  className={cn(
                    "max-w-[85%] rounded-2xl px-4 py-3",
                    isCustomer
                      ? "bg-navy text-white"
                      : "bg-navy-50 text-navy-800"
                  )}
                >
                  <p
                    className={cn(
                      "text-xs font-semibold",
                      isCustomer ? "text-navy-200" : "text-navy-500"
                    )}
                  >
                    {message.authorName} ·{" "}
                    {isCustomer ? "You" : "Support"}
                  </p>
                  <p className="mt-1 whitespace-pre-wrap text-sm leading-relaxed">
                    {message.message}
                  </p>
                  <p
                    className={cn(
                      "mt-2 text-[11px]",
                      isCustomer ? "text-navy-300" : "text-navy-400"
                    )}
                  >
                    {formatDateTime(message.createdAt)}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      <section className="card p-6">
        <h3 className="font-display text-lg font-bold text-navy-900">
          Add a reply
        </h3>
        <div className="mt-4">
          <TicketReplyForm
            ticketId={ticket._id.toString()}
            closed={ticket.status === "closed"}
          />
        </div>
      </section>
    </div>
  );
}
