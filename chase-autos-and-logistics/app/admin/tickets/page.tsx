import Link from "next/link";
import { connectDB, isDbConfigured } from "@/lib/db";
import { SupportTicket } from "@/models/SupportTicket";
import {
  ADMIN_PAGE_SIZE,
  STATUS_LABELS,
  TICKET_PRIORITIES,
  TICKET_STATUSES,
} from "@/lib/constants";
import { AdminPageHeader, StatTiles } from "@/components/admin/AdminUI";
import { AdminFilters } from "@/components/admin/AdminFilters";
import { Pagination, EmptyState } from "@/components/ui/Pagination";
import { StatusBadge } from "@/components/ui/Badge";
import { cn, formatDateTime, formatNumber } from "@/lib/utils";
import { toDTOList, type TicketDTO } from "@/components/admin/types";

export const dynamic = "force-dynamic";

const PRIORITY_STYLES: Record<string, string> = {
  low: "bg-navy-100 text-navy-600",
  medium: "bg-blue-100 text-blue-700",
  high: "bg-amber-100 text-amber-700",
  urgent: "bg-red-100 text-red-700",
};

const PRIORITY_LABELS: Record<string, string> = {
  low: "Low",
  medium: "Medium",
  high: "High",
  urgent: "Urgent",
};

export default async function AdminTicketsPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const sp = await searchParams;
  const value = (key: string) =>
    typeof sp[key] === "string" ? (sp[key] as string) : "";

  const page = Math.max(1, Number(value("page") || 1));
  const q = value("q");
  const status = value("status");
  const priority = value("priority");

  let items: TicketDTO[] = [];
  let pages = 1;
  let open = 0;
  let urgent = 0;

  if (isDbConfigured()) {
    try {
      await connectDB();
      const query: Record<string, unknown> = {};
      if (q) {
        const rx = new RegExp(q.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i");
        query.$or = [
          { ticketNumber: rx },
          { subject: rx },
          { email: rx },
          { name: rx },
        ];
      }
      if (status) query.status = status;
      if (priority) query.priority = priority;

      const [docs, count, openCount, urgentCount] = await Promise.all([
        SupportTicket.find(query)
          .sort({ lastReplyAt: -1 })
          .skip((page - 1) * ADMIN_PAGE_SIZE)
          .limit(ADMIN_PAGE_SIZE)
          .lean(),
        SupportTicket.countDocuments(query),
        SupportTicket.countDocuments({ status: { $in: ["open", "in_progress"] } }),
        SupportTicket.countDocuments({
          priority: "urgent",
          status: { $nin: ["resolved", "closed"] },
        }),
      ]);
      items = toDTOList<TicketDTO>(docs);
      pages = Math.ceil(count / ADMIN_PAGE_SIZE) || 1;
      open = openCount;
      urgent = urgentCount;
    } catch {
      items = [];
    }
  }

  const buildHref = (next: number) => {
    const params = new URLSearchParams();
    if (q) params.set("q", q);
    if (status) params.set("status", status);
    if (priority) params.set("priority", priority);
    params.set("page", String(next));
    return `/admin/tickets?${params.toString()}`;
  };

  return (
    <div>
      <AdminPageHeader
        title="Support Tickets"
        description="Respond to customer enquiries and resolve issues quickly."
      />

      <StatTiles
        items={[
          { label: "Open tickets", value: formatNumber(open) },
          { label: "Urgent", value: formatNumber(urgent) },
        ]}
      />

      <AdminFilters
        basePath="/admin/tickets"
        initialValues={{ q, status, priority }}
        fields={[
          { name: "q", type: "search", placeholder: "Ticket number, subject or email" },
          {
            name: "status",
            label: "Status",
            type: "select",
            options: TICKET_STATUSES.map((s) => ({
              value: s,
              label: STATUS_LABELS[s] ?? s,
            })),
          },
          {
            name: "priority",
            label: "Priority",
            type: "select",
            options: TICKET_PRIORITIES.map((p) => ({
              value: p,
              label: PRIORITY_LABELS[p] ?? p,
            })),
          },
        ]}
      />

      {items.length === 0 ? (
        <EmptyState
          title="No tickets found"
          message="Customer support requests will appear here."
        />
      ) : (
        <>
          <div className="table-wrap">
            <table className="table">
              <thead>
                <tr>
                  <th>Ticket</th>
                  <th>Requester</th>
                  <th>Subject</th>
                  <th>Priority</th>
                  <th>Status</th>
                  <th>Last reply</th>
                  <th className="text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {items.map((ticket) => (
                  <tr key={ticket._id}>
                    <td className="font-mono text-xs font-semibold text-navy-900">
                      {ticket.ticketNumber}
                    </td>
                    <td>
                      <p className="font-medium text-navy-900">{ticket.name}</p>
                      <p className="text-xs text-navy-400">{ticket.email}</p>
                    </td>
                    <td className="max-w-[220px] truncate">{ticket.subject}</td>
                    <td>
                      <span
                        className={cn(
                          "rounded-full px-2.5 py-1 text-xs font-semibold capitalize",
                          PRIORITY_STYLES[ticket.priority] ??
                            "bg-navy-100 text-navy-600"
                        )}
                      >
                        {ticket.priority}
                      </span>
                    </td>
                    <td>
                      <StatusBadge status={ticket.status} />
                    </td>
                    <td className="whitespace-nowrap text-navy-500">
                      {formatDateTime(ticket.lastReplyAt)}
                    </td>
                    <td className="text-right">
                      <Link
                        href={`/admin/tickets/${ticket._id}`}
                        className="text-xs font-semibold text-brand-red transition hover:text-brand-redDark"
                      >
                        View
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <Pagination page={page} pages={pages} buildHref={buildHref} />
        </>
      )}
    </div>
  );
}
