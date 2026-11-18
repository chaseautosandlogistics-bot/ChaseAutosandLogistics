"use client";

import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { formatNaira, formatNumber } from "@/lib/utils";
import type { AdminOverviewDTO } from "@/types";

const STATUS_COLORS = [
  "#071B3A",
  "#274070",
  "#41598A",
  "#6C82AB",
  "#ED101B",
  "#C20C15",
  "#9DAECB",
  "#0B2144",
  "#10B981",
];

function Panel({
  title,
  subtitle,
  children,
  empty,
}: {
  title: string;
  subtitle?: string;
  children: React.ReactNode;
  empty?: boolean;
}) {
  return (
    <div className="card p-5">
      <div className="mb-4">
        <h3 className="font-display text-base font-bold text-navy-900">
          {title}
        </h3>
        {subtitle && <p className="text-xs text-navy-400">{subtitle}</p>}
      </div>
      {empty ? (
        <div className="flex h-64 items-center justify-center rounded-xl border border-dashed border-navy-200 bg-navy-50/40 text-sm text-navy-400">
          No data yet
        </div>
      ) : (
        children
      )}
    </div>
  );
}

const currencyTick = (value: number) =>
  value >= 1000 ? `₦${Math.round(value / 1000)}k` : `₦${value}`;

export function OverviewCharts({ data }: { data: AdminOverviewDTO }) {
  const hasMonthly = data.monthlySales.length > 0;
  const hasWeekly = data.weeklySales.length > 0;
  const hasStatus = data.orderStats.some((s) => s.value > 0);
  const hasGrowth = data.customerGrowth.length > 0;

  return (
    <div className="grid grid-cols-1 gap-5 xl:grid-cols-2">
      <Panel
        title="Monthly revenue"
        subtitle="Paid order value across the last 12 months"
        empty={!hasMonthly}
      >
        <ResponsiveContainer width="100%" height={260}>
          <AreaChart data={data.monthlySales}>
            <defs>
              <linearGradient id="revenueFill" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#ED101B" stopOpacity={0.35} />
                <stop offset="95%" stopColor="#ED101B" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="#E6EAF3" vertical={false} />
            <XAxis dataKey="label" tick={{ fontSize: 12, fill: "#6C82AB" }} tickLine={false} axisLine={false} />
            <YAxis tickFormatter={currencyTick} tick={{ fontSize: 12, fill: "#6C82AB" }} tickLine={false} axisLine={false} width={56} />
            <Tooltip
              formatter={(value: number) => formatNaira(value)}
              contentStyle={{ borderRadius: 12, border: "1px solid #E6EAF3", fontSize: 12 }}
            />
            <Area
              type="monotone"
              dataKey="value"
              stroke="#ED101B"
              strokeWidth={2.5}
              fill="url(#revenueFill)"
            />
          </AreaChart>
        </ResponsiveContainer>
      </Panel>

      <Panel
        title="Weekly sales"
        subtitle="Paid order value over the last 7 days"
        empty={!hasWeekly}
      >
        <ResponsiveContainer width="100%" height={260}>
          <BarChart data={data.weeklySales}>
            <CartesianGrid strokeDasharray="3 3" stroke="#E6EAF3" vertical={false} />
            <XAxis dataKey="label" tick={{ fontSize: 12, fill: "#6C82AB" }} tickLine={false} axisLine={false} />
            <YAxis tickFormatter={currencyTick} tick={{ fontSize: 12, fill: "#6C82AB" }} tickLine={false} axisLine={false} width={56} />
            <Tooltip
              formatter={(value: number) => formatNaira(value)}
              contentStyle={{ borderRadius: 12, border: "1px solid #E6EAF3", fontSize: 12 }}
            />
            <Bar dataKey="value" fill="#071B3A" radius={[6, 6, 0, 0]} maxBarSize={48} />
          </BarChart>
        </ResponsiveContainer>
      </Panel>

      <Panel
        title="Orders by status"
        subtitle="Distribution of all orders"
        empty={!hasStatus}
      >
        <ResponsiveContainer width="100%" height={260}>
          <PieChart>
            <Pie
              data={data.orderStats.filter((s) => s.value > 0)}
              dataKey="value"
              nameKey="label"
              innerRadius={60}
              outerRadius={100}
              paddingAngle={3}
            >
              {data.orderStats
                .filter((s) => s.value > 0)
                .map((entry, index) => (
                  <Cell
                    key={entry.label}
                    fill={STATUS_COLORS[index % STATUS_COLORS.length]}
                  />
                ))}
            </Pie>
            <Tooltip
              formatter={(value: number) => formatNumber(value)}
              contentStyle={{ borderRadius: 12, border: "1px solid #E6EAF3", fontSize: 12 }}
            />
          </PieChart>
        </ResponsiveContainer>
        <div className="mt-3 flex flex-wrap gap-x-4 gap-y-2">
          {data.orderStats
            .filter((s) => s.value > 0)
            .map((entry, index) => (
              <span key={entry.label} className="flex items-center gap-1.5 text-xs text-navy-600">
                <span
                  className="h-2.5 w-2.5 rounded-full"
                  style={{ background: STATUS_COLORS[index % STATUS_COLORS.length] }}
                />
                {entry.label} ({entry.value})
              </span>
            ))}
        </div>
      </Panel>

      <Panel
        title="Customer growth"
        subtitle="New customers registered per month"
        empty={!hasGrowth}
      >
        <ResponsiveContainer width="100%" height={260}>
          <LineChart data={data.customerGrowth}>
            <CartesianGrid strokeDasharray="3 3" stroke="#E6EAF3" vertical={false} />
            <XAxis dataKey="label" tick={{ fontSize: 12, fill: "#6C82AB" }} tickLine={false} axisLine={false} />
            <YAxis tick={{ fontSize: 12, fill: "#6C82AB" }} tickLine={false} axisLine={false} width={40} allowDecimals={false} />
            <Tooltip
              formatter={(value: number) => formatNumber(value)}
              contentStyle={{ borderRadius: 12, border: "1px solid #E6EAF3", fontSize: 12 }}
            />
            <Line
              type="monotone"
              dataKey="value"
              stroke="#10B981"
              strokeWidth={2.5}
              dot={{ r: 3, fill: "#10B981" }}
              activeDot={{ r: 5 }}
            />
          </LineChart>
        </ResponsiveContainer>
      </Panel>
    </div>
  );
}
