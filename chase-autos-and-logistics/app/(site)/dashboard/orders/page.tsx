import Link from "next/link";
import { Package } from "lucide-react";
import { requireUser } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import { Order } from "@/models/Order";
import { StatusBadge } from "@/components/ui/Badge";
import { EmptyState, Pagination } from "@/components/ui/Pagination";
import { formatDate, formatNaira } from "@/lib/utils";

const PAGE_SIZE = 10;

export default async function OrdersPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const user = await requireUser();
  const sp = await searchParams;
  const page = Math.max(1, Number(sp.page || 1) || 1);

  await connectDB();
  const [orders, total] = await Promise.all([
    Order.find({ user: user._id })
      .sort({ createdAt: -1 })
      .skip((page - 1) * PAGE_SIZE)
      .limit(PAGE_SIZE)
      .lean(),
    Order.countDocuments({ user: user._id }),
  ]);

  const pages = Math.ceil(total / PAGE_SIZE) || 1;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-display text-xl font-bold text-navy-900">
            My orders
          </h2>
          <p className="mt-1 text-sm text-navy-500">
            Track and manage your purchases.
          </p>
        </div>
        <Link href="/cars" className="btn-outline !py-2.5">
          Continue shopping
        </Link>
      </div>

      {orders.length === 0 ? (
        <EmptyState
          title="No orders yet"
          message="Once you place an order it will appear here with live status updates."
          icon={Package}
          action={
            <Link href="/cars" className="btn-navy">
              Start shopping
            </Link>
          }
        />
      ) : (
        <>
          <div className="table-wrap">
            <table className="table">
              <thead>
                <tr>
                  <th>Order</th>
                  <th>Date</th>
                  <th>Items</th>
                  <th>Total</th>
                  <th>Status</th>
                  <th>Payment</th>
                  <th className="text-right">Action</th>
                </tr>
              </thead>
              <tbody>
                {orders.map((order) => {
                  const itemCount = order.items.reduce(
                    (sum, item) => sum + (item.quantity || 0),
                    0
                  );
                  return (
                    <tr key={order._id.toString()}>
                      <td className="font-semibold text-navy-900">
                        {order.orderNumber}
                      </td>
                      <td>{formatDate(order.createdAt)}</td>
                      <td>
                        {itemCount} item{itemCount === 1 ? "" : "s"}
                      </td>
                      <td className="font-semibold">
                        {formatNaira(order.total)}
                      </td>
                      <td>
                        <StatusBadge status={order.status} />
                      </td>
                      <td>
                        <StatusBadge status={order.paymentStatus} />
                      </td>
                      <td className="text-right">
                        <Link
                          href={`/dashboard/orders/${order._id}`}
                          className="font-semibold text-brand-red transition hover:text-brand-redDark"
                        >
                          View
                        </Link>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          <Pagination
            page={page}
            pages={pages}
            buildHref={(target) => `/dashboard/orders?page=${target}`}
          />
        </>
      )}
    </div>
  );
}
