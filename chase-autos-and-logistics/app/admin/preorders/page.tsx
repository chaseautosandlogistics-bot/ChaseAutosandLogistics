import Link from "next/link";
import { connectDB, isDbConfigured } from "@/lib/db";
import { Preorder } from "@/models/Preorder";
import {
  ADMIN_PAGE_SIZE,
  PREORDER_STATUSES,
  STATUS_LABELS,
} from "@/lib/constants";
import { AdminPageHeader } from "@/components/admin/AdminUI";
import { AdminFilters } from "@/components/admin/AdminFilters";
import { Pagination, EmptyState } from "@/components/ui/Pagination";
import { StatusBadge } from "@/components/ui/Badge";
import { formatDate, formatNaira } from "@/lib/utils";
import { toDTOList, type PreorderDTO } from "@/components/admin/types";

export const dynamic = "force-dynamic";

export default async function AdminPreordersPage({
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
  const paymentStatus = value("paymentStatus");

  let items: PreorderDTO[] = [];
  let pages = 1;
  let cancellations = 0;

  if (isDbConfigured()) {
    try {
      await connectDB();
      const query: Record<string, unknown> = {};
      if (q) {
        const rx = new RegExp(q.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i");
        query.$or = [
          { reference: rx },
          { productName: rx },
          { "customer.fullName": rx },
          { "customer.email": rx },
        ];
      }
      if (status) query.status = status;
      if (paymentStatus) query.paymentStatus = paymentStatus;

      const [docs, count, pendingCancellations] = await Promise.all([
        Preorder.find(query)
          .sort({ createdAt: -1 })
          .skip((page - 1) * ADMIN_PAGE_SIZE)
          .limit(ADMIN_PAGE_SIZE)
          .lean(),
        Preorder.countDocuments(query),
        Preorder.countDocuments({
          cancellationRequested: true,
          status: { $nin: ["cancelled"] },
        }),
      ]);
      items = toDTOList<PreorderDTO>(docs);
      pages = Math.ceil(count / ADMIN_PAGE_SIZE) || 1;
      cancellations = pendingCancellations;
    } catch {
      items = [];
    }
  }

  const buildHref = (next: number) => {
    const params = new URLSearchParams();
    if (q) params.set("q", q);
    if (status) params.set("status", status);
    if (paymentStatus) params.set("paymentStatus", paymentStatus);
    params.set("page", String(next));
    return `/admin/preorders?${params.toString()}`;
  };

  return (
    <div>
      <AdminPageHeader
        title="Preorders"
        description="Manage customer deposits, balances and delivery timelines."
        actions={
          cancellations > 0 ? (
            <span className="badge bg-amber-100 text-amber-700">
              {cancellations} cancellation request
              {cancellations > 1 ? "s" : ""}
            </span>
          ) : undefined
        }
      />

      <AdminFilters
        basePath="/admin/preorders"
        initialValues={{ q, status, paymentStatus }}
        fields={[
          {
            name: "q",
            type: "search",
            placeholder: "Reference, product or customer",
          },
          {
            name: "status",
            label: "Status",
            type: "select",
            options: PREORDER_STATUSES.map((s) => ({
              value: s,
              label: STATUS_LABELS[s] ?? s,
            })),
          },
          {
            name: "paymentStatus",
            label: "Payment",
            type: "select",
            options: [
              { value: "pending", label: "Pending" },
              { value: "success", label: "Successful" },
              { value: "failed", label: "Failed" },
              { value: "refunded", label: "Refunded" },
            ],
          },
        ]}
      />

      {items.length === 0 ? (
        <EmptyState
          title="No preorders found"
          message="Preorders placed on the storefront will appear here."
        />
      ) : (
        <>
          <div className="table-wrap">
            <table className="table">
              <thead>
                <tr>
                  <th>Reference</th>
                  <th>Customer</th>
                  <th>Product</th>
                  <th>Total</th>
                  <th>Paid</th>
                  <th>Status</th>
                  <th>Created</th>
                  <th className="text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {items.map((preorder) => (
                  <tr key={preorder._id}>
                    <td>
                      <Link
                        href={`/admin/preorders/${preorder._id}`}
                        className="font-semibold text-navy-900 hover:text-brand-red"
                      >
                        {preorder.reference}
                      </Link>
                      {preorder.cancellationRequested && (
                        <span className="ml-2 rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-semibold text-amber-700">
                          Cancel?
                        </span>
                      )}
                    </td>
                    <td>
                      <p className="font-medium text-navy-900">
                        {preorder.customer?.fullName ?? "—"}
                      </p>
                      <p className="text-xs text-navy-400">
                        {preorder.customer?.email}
                      </p>
                    </td>
                    <td className="max-w-[200px] truncate">
                      {preorder.productName}
                    </td>
                    <td className="whitespace-nowrap">
                      {formatNaira(preorder.totalPrice)}
                    </td>
                    <td className="whitespace-nowrap">
                      {formatNaira(preorder.amountPaid)}
                    </td>
                    <td>
                      <StatusBadge status={preorder.status} />
                    </td>
                    <td className="whitespace-nowrap text-navy-500">
                      {formatDate(preorder.createdAt)}
                    </td>
                    <td className="text-right">
                      <Link
                        href={`/admin/preorders/${preorder._id}`}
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
