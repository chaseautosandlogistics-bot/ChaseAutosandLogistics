import {
  CalendarClock,
  Car,
  CreditCard,
  MonitorSmartphone,
  ShoppingBag,
  TrendingUp,
  Users,
} from "lucide-react";
import { getAdminOverview, EMPTY_OVERVIEW } from "@/services/reports";
import { StatCard } from "@/components/admin/StatCard";
import { OverviewCharts } from "@/components/admin/OverviewCharts";
import { AdminPageHeader, AdminPanel } from "@/components/admin/AdminUI";
import { ExportButton } from "@/components/admin/ExportButton";
import { formatNaira, formatNumber } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function AdminReportsPage() {
  const overview = await getAdminOverview().catch(() => EMPTY_OVERVIEW);

  const totalProductRevenue = overview.carRevenue + overview.electronicsRevenue;

  const salesRows = overview.monthlySales.map((month) => ({
    Period: month.label,
    "Revenue (₦)": month.value,
  }));

  const orderRows = overview.orderStats.map((stat) => ({
    Status: stat.label,
    Orders: stat.value,
  }));

  return (
    <div>
      <AdminPageHeader
        title="Reports"
        description="Revenue, product performance and customer analytics."
        actions={
          <ExportButton
            rows={salesRows}
            filename="chase-autos-and-logistics-monthly-revenue"
            label="Export revenue"
          />
        }
      />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          title="Total Revenue"
          value={formatNaira(overview.totalRevenue)}
          icon={TrendingUp}
          tone="red"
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
          title="Total Orders"
          value={formatNumber(overview.totalOrders)}
          icon={ShoppingBag}
          tone="blue"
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
          title="Pending Orders"
          value={formatNumber(overview.pendingOrders)}
          icon={ShoppingBag}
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

      <div className="mt-6 grid grid-cols-1 gap-5 xl:grid-cols-2">
        <AdminPanel
          title="Revenue by product type"
          description="Paid order value split between vehicles and electronics"
        >
          <div className="space-y-4">
            <RevenueBar
              label="Vehicles"
              value={overview.carRevenue}
              total={totalProductRevenue}
              color="bg-navy"
            />
            <RevenueBar
              label="Electronics"
              value={overview.electronicsRevenue}
              total={totalProductRevenue}
              color="bg-brand-red"
            />
          </div>
        </AdminPanel>

        <AdminPanel
          title="Orders by status"
          description="Distribution across all orders"
          actions={
            <ExportButton
              rows={orderRows}
              filename="chase-autos-and-logistics-order-status"
              label="Export"
            />
          }
        >
          {overview.orderStats.every((stat) => stat.value === 0) ? (
            <p className="rounded-xl border border-dashed border-navy-200 bg-navy-50/40 p-6 text-center text-sm text-navy-400">
              No data yet
            </p>
          ) : (
            <ul className="divide-y divide-navy-100">
              {overview.orderStats.map((stat) => (
                <li
                  key={stat.label}
                  className="flex items-center justify-between py-2.5 text-sm"
                >
                  <span className="text-navy-600">{stat.label}</span>
                  <span className="font-semibold text-navy-900">
                    {formatNumber(stat.value)}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </AdminPanel>
      </div>

      <div className="mt-6 grid grid-cols-1 gap-5 xl:grid-cols-2">
        <AdminPanel title="Monthly revenue" description="Last 12 months">
          {overview.monthlySales.length === 0 ? (
            <p className="rounded-xl border border-dashed border-navy-200 bg-navy-50/40 p-6 text-center text-sm text-navy-400">
              No data yet
            </p>
          ) : (
            <ul className="divide-y divide-navy-100">
              {overview.monthlySales.map((month) => (
                <li
                  key={month.label}
                  className="flex items-center justify-between py-2.5 text-sm"
                >
                  <span className="text-navy-600">{month.label}</span>
                  <span className="font-semibold text-navy-900">
                    {formatNaira(month.value)}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </AdminPanel>

        <AdminPanel title="Yearly revenue" description="Last 5 years">
          {overview.yearlySales.length === 0 ? (
            <p className="rounded-xl border border-dashed border-navy-200 bg-navy-50/40 p-6 text-center text-sm text-navy-400">
              No data yet
            </p>
          ) : (
            <ul className="divide-y divide-navy-100">
              {overview.yearlySales.map((year) => (
                <li
                  key={year.label}
                  className="flex items-center justify-between py-2.5 text-sm"
                >
                  <span className="text-navy-600">{year.label}</span>
                  <span className="font-semibold text-navy-900">
                    {formatNaira(year.value)}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </AdminPanel>
      </div>
    </div>
  );
}

function RevenueBar({
  label,
  value,
  total,
  color,
}: {
  label: string;
  value: number;
  total: number;
  color: string;
}) {
  const percent = total > 0 ? Math.round((value / total) * 100) : 0;
  return (
    <div>
      <div className="mb-2 flex items-center justify-between text-sm">
        <span className="font-medium text-navy-700">{label}</span>
        <span className="text-navy-500">
          {formatNaira(value)} · {percent}%
        </span>
      </div>
      <div className="h-2.5 w-full overflow-hidden rounded-full bg-navy-100">
        <div
          className={`h-full rounded-full ${color}`}
          style={{ width: `${percent}%` }}
        />
      </div>
    </div>
  );
}
