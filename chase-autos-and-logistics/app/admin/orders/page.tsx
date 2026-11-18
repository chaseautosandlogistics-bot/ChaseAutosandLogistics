import Link from "next/link";
import { connectDB, isDbConfigured } from "@/lib/db";
import { Order } from "@/models/Order";
import {
  ADMIN_PAGE_SIZE,
  ORDER_STATUSES,
  ORDER_TYPE_LABELS,
  PAYMENT_STATUSES,
  STATUS_LABELS,
} from "@/lib/constants";
import { AdminPageHeader, StatTiles } from "@/components/admin/AdminUI";
import { AdminFilters } from "@/components/admin/AdminFilters";
import { ExportButton } from "@/components/admin/ExportButton";
import { Pagination, EmptyState } from "@/components/ui/Pagination";
import { StatusBadge } from "@/components/ui/Badge";
import { formatDateTime, formatNaira, formatNumber } from "@/lib/utils";
import { toDTOList, type OrderDTO } from "@/components/admin/types";

export const dynamic = "force-dynamic";

export default async function AdminOrdersPage({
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
  const type = value("type");

  let items: OrderDTO[] = [];
  let pages = 1;
  let revenue = 0;
  let pendingOrders = 0;

  if (isDbConfigured()) {
    try {
      await connectDB();
      const query: Record<string, unknown> = {};
      if (q) {
        const rx = new RegExp(q.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i");
        query.$or = [
          { orderNumber: rx },
          { "customer.fullName": rx },
          { "customer.email": rx },
        ];
      }
      if (status) query.status = status;
      if (paymentStatus) query.paymentStatus = paymentStatus;
      if (type) query.orderType = type;

      const [docs, count, totals] = await Promise.all([
        Order.find(query)
          .sort({ createdAt: -1 })
          .skip((page - 1) * ADMIN_PAGE_SIZE)
          .limit(ADMIN_PAGE_SIZE)
          .lean(),
        Order.countDocuments(query),
        Order.aggregate<{ revenue: number; pending: number }>([
          {
            $group: {
              _id: null,
              revenue: {
                $sum: {
                  $cond: [{ $eq: ["$paymentStatus", "success"] }, "$total", 0],
                },
              },
              pending: {
                $sum: { $cond: [{ $eq: ["$paymentStatus", "pending"] }, 1, 0] },
              },
            },
          },
        ]),
      ]);
      items = toDTOList<OrderDTO>(docs);
      pages = Math.ceil(count / ADMIN_PAGE_SIZE) || 1;
      revenue = totals[0]?.revenue ?? 0;
      pendingOrders = totals[0]?.pending ?? 0;
    } catch {
      items = [];
    }
  }

  const exportRows = items.map((order) => ({
    Order: order.orderNumber,
    Customer: order.customer?.fullName ?? "",
    Email: order.customer?.email ?? "",
    Type: ORDER_TYPE_LABELS[order.orderType] ?? order.orderType,
    Total: order.total,
    Status: STATUS_LABELS[order.status] ?? order.status,
    Payment: STATUS_LABELS[order.paymentStatus] ?? order.paymentStatus,
    Date: formatDateTime(order.createdAt),
  }));

  const buildHref = (next: number) => {
    const params = new URLSearchParams();
    if (q) params.set("q", q);
    if (status) params.set("status", status);
    if (paymentStatus) params.set("paymentStatus", paymentStatus);
    if (type) params.set("type", type);
    params.set("page", String(next));
    return `/admin/orders?${params.toString()}`;
  };

  return (
    <div>
      <AdminPageHeader
        title="Orders"
        description="Track and fulfil customer orders across vehicles and electronics."
        actions={
          <ExportButton rows={exportRows} filename="chase-autos-and-logistics-orders" />
        }
      />

      <StatTiles
        items={[
          { label: "Collected revenue", value: formatNaira(revenue) },
          { label: "Pending payments", value: formatNumber(pendingOrders) },
        ]}
      />

      <AdminFilters
        basePath="/admin/orders"
        initialValues={{ q, status, paymentStatus, type }}
        fields={[
          { name: "q", type: "search", placeholder: "Order number, name or email" },
          {
            name: "status",
            label: "Status",
            type: "select",
            options: ORDER_STATUSES.map((s) => ({
              value: s,
              label: STATUS_LABELS[s] ?? s,
            })),
          },
          {
            name: "paymentStatus",
            label: "Payment",
            type: "select",
            options: PAYMENT_STATUSES.map((s) => ({
              value: s,
              label: STATUS_LABELS[s] ?? s,
            })),
          },
          {
            name: "type",
            label: "Type",
            type: "select",
            options: [
              { value: "car", label: "Vehicle" },
              { value: "electronics", label: "Electronics" },
              { value: "mixed", label: "Mixed" },
            ],
          },
        ]}
      />

      {items.length === 0 ? (
        <EmptyState
          title="No orders found"
          message="Orders placed on the storefront will appear here."
        />
      ) : (
        <>
          <div className="table-wrap">
            <table className="table">
              <thead>
                <tr>
                  <th>Order</th>
                  <th>Customer</th>
                  <th>Type</th>
                  <th>Total</th>
                  <th>Status</th>
                  <th>Payment</th>
                  <th>Date</th>
                  <th className="text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {items.map((order) => (
                  <tr key={order._id}>
                    <td>
                      <Link
                        href={`/admin/orders/${order._id}`}
                        className="font-semibold text-navy-900 hover:text-brand-red"
                      >
                        {order.orderNumber}
                      </Link>
                    </td>
                    <td>
                      <p className="font-medium text-navy-900">
                        {order.customer?.fullName ?? "—"}
                      </p>
                      <p className="text-xs text-navy-400">
                        {order.customer?.email}
                      </p>
                    </td>
                    <td>{ORDER_TYPE_LABELS[order.orderType] ?? order.orderType}</td>
                    <td className="whitespace-nowrap">{formatNaira(order.total)}</td>
                    <td>
                      <StatusBadge status={order.status} />
                    </td>
                    <td>
                      <StatusBadge status={order.paymentStatus} />
                    </td>
                    <td className="whitespace-nowrap text-navy-500">
                      {formatDateTime(order.createdAt)}
                    </td>
                    <td className="text-right">
                      <Link
                        href={`/admin/orders/${order._id}`}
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
