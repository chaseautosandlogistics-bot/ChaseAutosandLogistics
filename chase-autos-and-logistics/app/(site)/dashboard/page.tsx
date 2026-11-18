import Link from "next/link";
import {
  ArrowRight,
  Bell,
  CreditCard,
  LifeBuoy,
  Package,
  Wallet,
  Zap,
} from "lucide-react";
import { requireUser } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import { Order } from "@/models/Order";
import { Preorder } from "@/models/Preorder";
import { SupportTicket } from "@/models/SupportTicket";
import { Notification } from "@/models/Notification";
import { StatCard } from "@/components/dashboard/StatCard";
import { StatusBadge } from "@/components/ui/Badge";
import { EmptyState } from "@/components/ui/Pagination";
import { formatDate, formatNaira } from "@/lib/utils";

export default async function DashboardPage() {
  const user = await requireUser();
  await connectDB();

  const [
    totalOrders,
    activePreorders,
    openTickets,
    unreadNotifications,
    pendingPayments,
    spentAgg,
    recentOrders,
    recentPreorders,
  ] = await Promise.all([
    Order.countDocuments({ user: user._id }),
    Preorder.countDocuments({
      user: user._id,
      status: { $nin: ["delivered", "cancelled", "refunded"] },
    }),
    SupportTicket.countDocuments({
      user: user._id,
      status: { $nin: ["resolved", "closed"] },
    }),
    Notification.countDocuments({
      recipient: user._id,
      recipientType: "customer",
      read: false,
    }),
    Order.countDocuments({ user: user._id, paymentStatus: "pending" }),
    Order.aggregate<{ total: number }>([
      { $match: { user: user._id, paymentStatus: "success" } },
      { $group: { _id: null, total: { $sum: "$total" } } },
    ]),
    Order.find({ user: user._id }).sort({ createdAt: -1 }).limit(5).lean(),
    Preorder.find({ user: user._id }).sort({ createdAt: -1 }).limit(5).lean(),
  ]);

  const totalSpent = spentAgg[0]?.total ?? 0;

  return (
    <div className="space-y-8">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        <StatCard
          icon={Package}
          label="Total orders"
          value={totalOrders}
          href="/dashboard/orders"
        />
        <StatCard
          icon={Zap}
          label="Active preorders"
          value={activePreorders}
          tone="amber"
          href="/dashboard/preorders"
        />
        <StatCard
          icon={Wallet}
          label="Total spent"
          value={formatNaira(totalSpent)}
          tone="emerald"
        />
        <StatCard
          icon={CreditCard}
          label="Pending payments"
          value={pendingPayments}
          tone="blue"
          href="/dashboard/orders"
        />
        <StatCard
          icon={LifeBuoy}
          label="Open tickets"
          value={openTickets}
          tone="red"
          href="/dashboard/tickets"
        />
        <StatCard
          icon={Bell}
          label="Unread notifications"
          value={unreadNotifications}
          tone="navy"
          href="/dashboard/notifications"
        />
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <section className="card p-6">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-lg font-bold text-navy-900">
              Recent orders
            </h2>
            <Link
              href="/dashboard/orders"
              className="inline-flex items-center gap-1 text-sm font-semibold text-brand-red transition hover:text-brand-redDark"
            >
              View all <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          <div className="mt-5">
            {recentOrders.length === 0 ? (
              <EmptyState
                title="No orders yet"
                message="Your completed purchases will show up here."
                icon={Package}
                action={
                  <Link href="/cars" className="btn-navy">
                    Start shopping
                  </Link>
                }
              />
            ) : (
              <ul className="divide-y divide-navy-100">
                {recentOrders.map((order) => (
                  <li key={order._id.toString()}>
                    <Link
                      href={`/dashboard/orders/${order._id}`}
                      className="flex items-center justify-between gap-3 py-3.5 transition hover:opacity-80"
                    >
                      <div className="min-w-0">
                        <p className="truncate text-sm font-semibold text-navy-900">
                          {order.orderNumber}
                        </p>
                        <p className="mt-0.5 text-xs text-navy-400">
                          {formatDate(order.createdAt)} ·{" "}
                          {order.items.length} item
                          {order.items.length === 1 ? "" : "s"}
                        </p>
                      </div>
                      <div className="flex shrink-0 items-center gap-3">
                        <span className="text-sm font-semibold text-navy-900">
                          {formatNaira(order.total)}
                        </span>
                        <StatusBadge status={order.status} />
                      </div>
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </section>

        <section className="card p-6">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-lg font-bold text-navy-900">
              Recent preorders
            </h2>
            <Link
              href="/dashboard/preorders"
              className="inline-flex items-center gap-1 text-sm font-semibold text-brand-red transition hover:text-brand-redDark"
            >
              View all <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          <div className="mt-5">
            {recentPreorders.length === 0 ? (
              <EmptyState
                title="No preorders yet"
                message="Reserve a vehicle or gadget and it will appear here."
                icon={Zap}
                action={
                  <Link href="/cars" className="btn-navy">
                    Browse products
                  </Link>
                }
              />
            ) : (
              <ul className="divide-y divide-navy-100">
                {recentPreorders.map((preorder) => (
                  <li key={preorder._id.toString()}>
                    <Link
                      href={`/dashboard/preorders/${preorder._id}`}
                      className="flex items-center justify-between gap-3 py-3.5 transition hover:opacity-80"
                    >
                      <div className="min-w-0">
                        <p className="truncate text-sm font-semibold text-navy-900">
                          {preorder.productName}
                        </p>
                        <p className="mt-0.5 text-xs text-navy-400">
                          {preorder.reference} · {formatDate(preorder.createdAt)}
                        </p>
                      </div>
                      <div className="flex shrink-0 items-center gap-3">
                        <span className="text-sm font-semibold text-navy-900">
                          {formatNaira(preorder.totalPrice)}
                        </span>
                        <StatusBadge status={preorder.status} />
                      </div>
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </section>
      </div>
    </div>
  );
}
