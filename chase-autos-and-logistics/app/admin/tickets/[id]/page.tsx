import mongoose from "mongoose";
import { notFound } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, MessageSquare, User as UserIcon } from "lucide-react";
import { connectDB, isDbConfigured } from "@/lib/db";
import { SupportTicket } from "@/models/SupportTicket";
import { AdminPageHeader } from "@/components/admin/AdminUI";
import { TicketDetailControls } from "@/components/admin/TicketDetailControls";
import { StatusBadge } from "@/components/ui/Badge";
import { cn, formatDateTime, initials } from "@/lib/utils";
import { toDTO, type TicketDTO } from "@/components/admin/types";

export const dynamic = "force-dynamic";

const PRIORITY_STYLES: Record<string, string> = {
  low: "bg-navy-100 text-navy-600",
  medium: "bg-blue-100 text-blue-700",
  high: "bg-amber-100 text-amber-700",
  urgent: "bg-red-100 text-red-700",
};

export default async function AdminTicketDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  if (!mongoose.isValidObjectId(id) || !isDbConfigured()) notFound();

  await connectDB();
  const ticket = await SupportTicket.findById(id).lean();
  if (!ticket) notFound();

  const data = toDTO<TicketDTO>(ticket);

  return (
    <div>
      <AdminPageHeader
        title={data.subject}
        description={`Ticket ${data.ticketNumber} · opened ${formatDateTime(data.createdAt)}`}
        actions={
          <Link href="/admin/tickets" className="btn-outline !py-2.5">
            <ArrowLeft className="h-4 w-4" /> Back to tickets
          </Link>
        }
      />

      <div className="mb-5 flex flex-wrap items-center gap-3">
        <StatusBadge status={data.status} />
        <span
          className={cn(
            "rounded-full px-2.5 py-1 text-xs font-semibold capitalize",
            PRIORITY_STYLES[data.priority] ?? "bg-navy-100 text-navy-600"
          )}
        >
          {data.priority} priority
        </span>
        <span className="badge bg-navy-100 text-navy-600">{data.category}</span>
      </div>

      <div className="grid grid-cols-1 gap-5 xl:grid-cols-3">
        <div className="space-y-5 xl:col-span-2">
          <section className="card p-5">
            <h2 className="mb-4 flex items-center gap-2 font-display text-base font-bold text-navy-900">
              <MessageSquare className="h-4 w-4 text-brand-red" /> Conversation
            </h2>
            {data.messages.length === 0 ? (
              <p className="rounded-xl bg-navy-50 p-4 text-sm text-navy-400">
                No messages yet.
              </p>
            ) : (
              <ul className="space-y-4">
                {data.messages.map((message, index) => {
                  const isStaff = message.authorType === "staff";
                  return (
                    <li
                      key={message._id ?? index}
                      className={cn(
                        "flex gap-3",
                        isStaff && "flex-row-reverse text-right"
                      )}
                    >
                      <span
                        className={cn(
                          "flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-xs font-bold",
                          isStaff
                            ? "bg-brand-red text-white"
                            : "bg-navy-100 text-navy-700"
                        )}
                      >
                        {initials(message.authorName)}
                      </span>
                      <div
                        className={cn(
                          "max-w-[80%] rounded-2xl p-3.5",
                          isStaff
                            ? "bg-brand-red/5"
                            : "bg-navy-50"
                        )}
                      >
                        <p className="text-xs font-semibold text-navy-900">
                          {message.authorName}
                          <span className="ml-2 font-normal capitalize text-navy-400">
                            {message.authorType}
                          </span>
                        </p>
                        <p className="mt-1 whitespace-pre-wrap text-sm text-navy-700">
                          {message.message}
                        </p>
                        <p className="mt-1.5 text-[11px] text-navy-400">
                          {formatDateTime(message.createdAt)}
                        </p>
                      </div>
                    </li>
                  );
                })}
              </ul>
            )}
          </section>

          <TicketDetailControls ticket={data} />
        </div>

        <div className="space-y-5">
          <section className="card p-5">
            <h2 className="mb-3 flex items-center gap-2 font-display text-base font-bold text-navy-900">
              <UserIcon className="h-4 w-4 text-brand-red" /> Requester
            </h2>
            <p className="font-semibold text-navy-900">{data.name}</p>
            <p className="text-sm text-navy-500">{data.email}</p>
            {data.phone && <p className="text-sm text-navy-500">{data.phone}</p>}
            {data.order && (
              <Link
                href={`/admin/orders/${data.order}`}
                className="mt-3 inline-block text-xs font-semibold text-brand-red hover:text-brand-redDark"
              >
                View related order
              </Link>
            )}
          </section>

          <section className="card p-5">
            <h2 className="mb-3 font-display text-base font-bold text-navy-900">
              Timeline
            </h2>
            <ul className="space-y-2 text-sm text-navy-600">
              <li>Opened · {formatDateTime(data.createdAt)}</li>
              <li>Last reply · {formatDateTime(data.lastReplyAt)}</li>
              <li>Last updated · {formatDateTime(data.updatedAt)}</li>
            </ul>
          </section>
        </div>
      </div>
    </div>
  );
}
