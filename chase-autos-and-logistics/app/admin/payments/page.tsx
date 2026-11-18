import { connectDB, isDbConfigured } from "@/lib/db";
import { Payment } from "@/models/Payment";
import { ADMIN_PAGE_SIZE, PAYMENT_STATUSES, STATUS_LABELS } from "@/lib/constants";
import { AdminPageHeader, StatTiles } from "@/components/admin/AdminUI";
import { AdminFilters } from "@/components/admin/AdminFilters";
import { ExportButton } from "@/components/admin/ExportButton";
import { Pagination, EmptyState } from "@/components/ui/Pagination";
import { StatusBadge } from "@/components/ui/Badge";
import { formatDateTime, formatNaira, formatNumber } from "@/lib/utils";
import { toDTOList } from "@/components/admin/types";

export const dynamic = "force-dynamic";

const PURPOSE_LABELS: Record<string, string> = {
  order: "Order payment",
  preorder_deposit: "Preorder deposit",
  preorder_balance: "Preorder balance",
};

interface PaymentRow {
  _id: string;
  reference: string;
  purpose: string;
  amount: number;
  currency: string;
  status: string;
  method: string;
  channel?: string;
  paidAt?: string;
  createdAt: string;
  user?: { fullName?: string; email?: string } | string;
  order?: { orderNumber?: string } | string;
}

function resolveUser(user: PaymentRow["user"]) {
  if (!user || typeof user === "string") return { name: "—", email: "" };
  return { name: user.fullName ?? "—", email: user.email ?? "" };
}

export default async function AdminPaymentsPage({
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
  const purpose = value("purpose");

  let items: PaymentRow[] = [];
  let pages = 1;
  let collected = 0;
  let pending = 0;

  if (isDbConfigured()) {
    try {
      await connectDB();
      const query: Record<string, unknown> = {};
      if (q) {
        query.reference = new RegExp(
          q.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"),
          "i"
        );
      }
      if (status) query.status = status;
      if (purpose) query.purpose = purpose;

      const [docs, count, totals] = await Promise.all([
        Payment.find(query)
          .populate("user", "fullName email")
          .populate("order", "orderNumber")
          .sort({ createdAt: -1 })
          .skip((page - 1) * ADMIN_PAGE_SIZE)
          .limit(ADMIN_PAGE_SIZE)
          .lean(),
        Payment.countDocuments(query),
        Payment.aggregate<{ collected: number; pending: number }>([
          {
            $group: {
              _id: null,
              collected: {
                $sum: { $cond: [{ $eq: ["$status", "success"] }, "$amount", 0] },
              },
              pending: {
                $sum: { $cond: [{ $eq: ["$status", "pending"] }, "$amount", 0] },
              },
            },
          },
        ]),
      ]);
      items = toDTOList<PaymentRow>(docs);
      pages = Math.ceil(count / ADMIN_PAGE_SIZE) || 1;
      collected = totals[0]?.collected ?? 0;
      pending = totals[0]?.pending ?? 0;
    } catch {
      items = [];
    }
  }

  const exportRows = items.map((payment) => {
    const user = resolveUser(payment.user);
    return {
      Reference: payment.reference,
      Customer: user.name,
      Email: user.email,
      Purpose: PURPOSE_LABELS[payment.purpose] ?? payment.purpose,
      Amount: payment.amount,
      Currency: payment.currency,
      Status: STATUS_LABELS[payment.status] ?? payment.status,
      Method: payment.method,
      Date: formatDateTime(payment.createdAt),
    };
  });

  const buildHref = (next: number) => {
    const params = new URLSearchParams();
    if (q) params.set("q", q);
    if (status) params.set("status", status);
    if (purpose) params.set("purpose", purpose);
    params.set("page", String(next));
    return `/admin/payments?${params.toString()}`;
  };

  return (
    <div>
      <AdminPageHeader
        title="Payments"
        description="Monitor every transaction across orders and preorder deposits."
        actions={
          <ExportButton rows={exportRows} filename="chase-autos-and-logistics-payments" />
        }
      />

      <StatTiles
        items={[
          { label: "Collected", value: formatNaira(collected) },
          { label: "Pending", value: formatNaira(pending) },
          { label: "Transactions", value: formatNumber(items.length) },
        ]}
      />

      <AdminFilters
        basePath="/admin/payments"
        initialValues={{ q, status, purpose }}
        fields={[
          { name: "q", type: "search", placeholder: "Payment reference" },
          {
            name: "status",
            label: "Status",
            type: "select",
            options: PAYMENT_STATUSES.map((s) => ({
              value: s,
              label: STATUS_LABELS[s] ?? s,
            })),
          },
          {
            name: "purpose",
            label: "Purpose",
            type: "select",
            options: [
              { value: "order", label: "Order payment" },
              { value: "preorder_deposit", label: "Preorder deposit" },
              { value: "preorder_balance", label: "Preorder balance" },
            ],
          },
        ]}
      />

      {items.length === 0 ? (
        <EmptyState
          title="No payments found"
          message="Successful and pending transactions will appear here."
        />
      ) : (
        <>
          <div className="table-wrap">
            <table className="table">
              <thead>
                <tr>
                  <th>Reference</th>
                  <th>Customer</th>
                  <th>Purpose</th>
                  <th>Amount</th>
                  <th>Status</th>
                  <th>Method</th>
                  <th>Date</th>
                </tr>
              </thead>
              <tbody>
                {items.map((payment) => {
                  const user = resolveUser(payment.user);
                  return (
                    <tr key={payment._id}>
                      <td className="font-mono text-xs font-semibold text-navy-900">
                        {payment.reference}
                      </td>
                      <td>
                        <p className="font-medium text-navy-900">{user.name}</p>
                        <p className="text-xs text-navy-400">{user.email}</p>
                      </td>
                      <td>{PURPOSE_LABELS[payment.purpose] ?? payment.purpose}</td>
                      <td className="whitespace-nowrap font-medium text-navy-900">
                        {formatNaira(payment.amount)}
                      </td>
                      <td>
                        <StatusBadge status={payment.status} />
                      </td>
                      <td className="capitalize">{payment.method}</td>
                      <td className="whitespace-nowrap text-navy-500">
                        {formatDateTime(payment.createdAt)}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          <Pagination page={page} pages={pages} buildHref={buildHref} />
        </>
      )}
    </div>
  );
}
