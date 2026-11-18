import Link from "next/link";
import { CreditCard } from "lucide-react";
import { requireUser } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import { Payment } from "@/models/Payment";
import { StatusBadge } from "@/components/ui/Badge";
import { EmptyState } from "@/components/ui/Pagination";
import { formatDate, formatNaira } from "@/lib/utils";

const PURPOSE_LABELS: Record<string, string> = {
  order: "Order",
  preorder_deposit: "Preorder deposit",
  preorder_balance: "Preorder balance",
};

export default async function PaymentsPage() {
  const user = await requireUser();
  await connectDB();
  const payments = await Payment.find({ user: user._id })
    .sort({ createdAt: -1 })
    .lean();

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-display text-xl font-bold text-navy-900">
          Payment history
        </h2>
        <p className="mt-1 text-sm text-navy-500">
          Every transaction associated with your account.
        </p>
      </div>

      {payments.length === 0 ? (
        <EmptyState
          title="No payments yet"
          message="Payments for orders and preorder deposits will be listed here."
          icon={CreditCard}
        />
      ) : (
        <div className="table-wrap">
          <table className="table">
            <thead>
              <tr>
                <th>Reference</th>
                <th>Purpose</th>
                <th>Amount</th>
                <th>Status</th>
                <th>Channel</th>
                <th>Date</th>
                <th>Paid</th>
                <th className="text-right">Action</th>
              </tr>
            </thead>
            <tbody>
              {payments.map((payment) => {
                const relatedHref = payment.order
                  ? `/dashboard/orders/${payment.order}`
                  : payment.preorder
                    ? `/dashboard/preorders/${payment.preorder}`
                    : null;

                return (
                  <tr key={payment._id.toString()}>
                    <td className="font-mono text-xs font-medium text-navy-900">
                      {payment.reference}
                    </td>
                    <td>{PURPOSE_LABELS[payment.purpose] || payment.purpose}</td>
                    <td className="font-semibold">
                      {formatNaira(payment.amount)}
                    </td>
                    <td>
                      <StatusBadge status={payment.status} />
                    </td>
                    <td className="capitalize">{payment.channel || "—"}</td>
                    <td>{formatDate(payment.createdAt)}</td>
                    <td>{formatDate(payment.paidAt)}</td>
                    <td className="text-right">
                      {relatedHref ? (
                        <Link
                          href={relatedHref}
                          className="font-semibold text-brand-red transition hover:text-brand-redDark"
                        >
                          View
                        </Link>
                      ) : (
                        <span className="text-navy-300">—</span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
