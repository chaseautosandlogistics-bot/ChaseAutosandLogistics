import Link from "next/link";
import {
  CalendarClock,
  Car,
  Clock,
  CreditCard,
  MonitorSmartphone,
  ShoppingBag,
  TrendingUp,
  Users,
} from "lucide-react";
import { connectDB, isDbConfigured } from "@/lib/db";
import { getAdminOverview, EMPTY_OVERVIEW } from "@/services/reports";
import { Order } from "@/models/Order";
import { ActivityLog } from "@/models/ActivityLog";
import { StatCard } from "@/components/admin/StatCard";
import { OverviewCharts } from "@/components/admin/OverviewCharts";
import { AdminPageHeader, AdminPanel } from "@/components/admin/AdminUI";
import { StatusBadge } from "@/components/ui/Badge";
import { EmptyState } from "@/components/ui/Pagination";
import { ORDER_TYPE_LABELS } from "@/lib/constants";
import { formatDateTime, formatNaira, formatNumber } from "@/lib/utils";
import { toDTO } from "@/components/admin/types";
import type { ActivityDTO, OrderDTO } from "@/components/admin/types";

async function getRecent() {
  if (!isDbConfigured()) {
    return { orders: [] as OrderDTO[], activity: [] as ActivityDTO[] };
  }
  try {
    await connectDB();
    const [orders, activity] = await Promise.all([
      Order.find().sort({ createdAt: -1 }).limit(8).lean(),
      ActivityLog.find().sort({ createdAt: -1 }).limit(8).lean(),
    ]);
    return {
      orders: toDTO<OrderDTO[]>(orders),
      activity: toDTO<ActivityDTO[]>(activity),
    };
  } catch {
    return { orders: [] as OrderDTO[], activity: [] as ActivityDTO[] };
  }
}

export default async function AdminOverviewPage() {
  const [overview, recent] = await Promise.all([
    getAdminOverview().catch(() => EMPTY_OVERVIEW),
    getRecent(),
  ]);

  return (
    <div>
      <AdminPageHeader
        title="Overview"
        description="A snapshot of revenue, sales and activity across CHASE AUTOS AND LOGISTICS."
        actions={
          <Link href="/admin/reports" className="btn-navy !py-2.5">
            <TrendingUp className="h-4 w-4" /> View reports
          </Link>
        }
      />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          title="Total Revenue"
          value={formatNaira(overview.totalRevenue)}
          icon={TrendingUp}
          tone="red"
          hint="Paid orders + preorder deposits"
        />
        <StatCard
          title="Total Orders"
          value={formatNumber(overview.totalOrders)}
          icon={ShoppingBag}
          tone="navy"
        />
        <StatCard
          title="Preorders"
          value={formatNumber(overview.totalPreorders)}
          icon={CalendarClock}
          tone="violet"
        />
        <StatCard
          title="Customers"
          value={formatNumber(overview.totalCustomers)}
          icon={Users}
          tone="blue"
        />
        <StatCard
          title="Vehicles Sold"
          value={formatNumber(overview.carsSold)}
          icon={Car}
          tone="navy"
        />
        <StatCard
          title="Electronics Sold"
          value={formatNumber(overview.electronicsSold)}
          icon={MonitorSmartphone}
          tone="emerald"
        />
        <StatCard
          title="Pending Orders"
          value={formatNumber(overview.pendingOrders)}
          icon={Clock}
          tone="amber"
        />
        <StatCard
          title="Pending Payments"
          value={formatNumber(overview.pendingPayments)}
          icon={CreditCard}
          tone="amber"
        />
      </div>

      <div className="mt-6">
        <OverviewCharts data={overview} />
      </div>

      <div className="mt-6 grid grid-cols-1 gap-5 xl:grid-cols-3">
        <AdminPanel
          title="Recent orders"
          description="Latest 8 orders"
          className="xl:col-span-2"
          actions={
            <Link
              href="/admin/orders"
              className="text-xs font-semibold text-brand-red transition hover:text-brand-redDark"
            >
              View all
            </Link>
          }
        >
          {recent.orders.length === 0 ? (
            <EmptyState
              title="No orders yet"
              message="Orders placed on the storefront will appear here."
            />
          ) : (
            <div className="table-wrap">
              <table className="table">
                <thead>
                  <tr>
                    <th>Order</th>
                    <th>Customer</th>
                    <th>Type</th>
                    <th>Total</th>
                    <th>Status</th>
                    <th>Date</th>
                  </tr>
                </thead>
                <tbody>
                  {recent.orders.map((order) => (
                    <tr key={order._id}>
                      <td>
                        <Link
                          href={`/admin/orders/${order._id}`}
                          className="font-semibold text-navy-900 hover:text-brand-red"
                        >
                          {order.orderNumber}
                        </Link>
                      </td>
                      <td>{order.customer?.fullName ?? "—"}</td>
                      <td>{ORDER_TYPE_LABELS[order.orderType] ?? order.orderType}</td>
                      <td>{formatNaira(order.total)}</td>
                      <td>
                        <StatusBadge status={order.status} />
                      </td>
                      <td className="whitespace-nowrap text-navy-500">
                        {formatDateTime(order.createdAt)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </AdminPanel>

        <AdminPanel title="Recent activity" description="Latest admin actions">
          {recent.activity.length === 0 ? (
            <EmptyState
              title="No activity yet"
              message="Administrative actions will be logged here."
            />
          ) : (
            <ol className="space-y-3">
              {recent.activity.map((item) => (
                <li
                  key={item._id}
                  className="rounded-xl border border-navy-100 bg-white p-3.5"
                >
                  <p className="text-sm font-medium text-navy-900">
                    {item.description}
                  </p>
                  <p className="mt-1 text-xs text-navy-400">
                    {item.actorName} · {formatDateTime(item.createdAt)}
                  </p>
                </li>
              ))}
            </ol>
          )}
        </AdminPanel>
      </div>
    </div>
  );
}
