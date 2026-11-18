import { connectDB, isDbConfigured } from "@/lib/db";
import { Order } from "@/models/Order";
import { Preorder } from "@/models/Preorder";
import { User } from "@/models/User";
import { ORDER_STATUSES, STATUS_LABELS } from "@/lib/constants";
import type { AdminOverviewDTO } from "@/types";

export const EMPTY_OVERVIEW: AdminOverviewDTO = {
  totalRevenue: 0,
  carsSold: 0,
  electronicsSold: 0,
  totalOrders: 0,
  totalPreorders: 0,
  totalCustomers: 0,
  pendingOrders: 0,
  pendingPayments: 0,
  weeklySales: [],
  monthlySales: [],
  yearlySales: [],
  carRevenue: 0,
  electronicsRevenue: 0,
  orderStats: [],
  customerGrowth: [],
};

const monthLabel = (value: string) => {
  const [year, month] = value.split("-").map(Number);
  return new Date(year, (month || 1) - 1, 1).toLocaleDateString("en-NG", {
    month: "short",
  });
};

const dayLabel = (value: string) => {
  const date = new Date(value);
  return date.toLocaleDateString("en-NG", { weekday: "short" });
};

interface Grouped {
  _id: string;
  value: number;
}

/**
 * Aggregated metrics powering the admin dashboard + reports module.
 * Returns zeros when the database is not configured so the UI still renders.
 */
export async function getAdminOverview(): Promise<AdminOverviewDTO> {
  if (!isDbConfigured()) return EMPTY_OVERVIEW;
  await connectDB();

  const now = new Date();
  const weekStart = new Date(now);
  weekStart.setDate(now.getDate() - 6);
  weekStart.setHours(0, 0, 0, 0);

  const monthStart = new Date(now.getFullYear(), now.getMonth() - 11, 1);
  const yearStart = new Date(now.getFullYear() - 4, 0, 1);
  const growthStart = new Date(now.getFullYear(), now.getMonth() - 5, 1);

  const [
    paidAgg,
    itemAgg,
    preorderAgg,
    totalOrders,
    totalPreorders,
    totalCustomers,
    pendingOrders,
    pendingPayments,
    weekly,
    monthly,
    yearly,
    statusAgg,
    growthAgg,
  ] = await Promise.all([
    Order.aggregate<{ revenue: number }>([
      { $match: { paymentStatus: "success" } },
      { $group: { _id: null, revenue: { $sum: "$total" } } },
    ]),
    Order.aggregate<{ _id: string; qty: number; revenue: number }>([
      { $match: { paymentStatus: "success" } },
      { $unwind: "$items" },
      {
        $group: {
          _id: "$items.productType",
          qty: { $sum: "$items.quantity" },
          revenue: { $sum: "$items.total" },
        },
      },
    ]),
    Preorder.aggregate<{ paid: number }>([
      { $group: { _id: null, paid: { $sum: "$amountPaid" } } },
    ]),
    Order.countDocuments(),
    Preorder.countDocuments(),
    User.countDocuments(),
    Order.countDocuments({
      status: { $in: ["pending", "confirmed", "processing", "awaiting_shipment"] },
    }),
    Order.countDocuments({ paymentStatus: "pending" }),
    Order.aggregate<Grouped>([
      { $match: { paymentStatus: "success", createdAt: { $gte: weekStart } } },
      {
        $group: {
          _id: { $dateToString: { format: "%Y-%m-%d", date: "$createdAt" } },
          value: { $sum: "$total" },
        },
      },
      { $sort: { _id: 1 } },
    ]),
    Order.aggregate<Grouped>([
      { $match: { paymentStatus: "success", createdAt: { $gte: monthStart } } },
      {
        $group: {
          _id: { $dateToString: { format: "%Y-%m", date: "$createdAt" } },
          value: { $sum: "$total" },
        },
      },
      { $sort: { _id: 1 } },
    ]),
    Order.aggregate<Grouped>([
      { $match: { paymentStatus: "success", createdAt: { $gte: yearStart } } },
      {
        $group: {
          _id: { $dateToString: { format: "%Y", date: "$createdAt" } },
          value: { $sum: "$total" },
        },
      },
      { $sort: { _id: 1 } },
    ]),
    Order.aggregate<Grouped>([
      { $group: { _id: "$status", value: { $sum: 1 } } },
    ]),
    User.aggregate<Grouped>([
      { $match: { createdAt: { $gte: growthStart } } },
      {
        $group: {
          _id: { $dateToString: { format: "%Y-%m", date: "$createdAt" } },
          value: { $sum: 1 },
        },
      },
      { $sort: { _id: 1 } },
    ]),
  ]);

  const carStats = itemAgg.find((item) => item._id === "car");
  const electronicsStats = itemAgg.find((item) => item._id === "electronics");
  const statusMap = new Map(statusAgg.map((s) => [s._id, s.value]));

  return {
    totalRevenue: (paidAgg[0]?.revenue ?? 0) + (preorderAgg[0]?.paid ?? 0),
    carsSold: carStats?.qty ?? 0,
    electronicsSold: electronicsStats?.qty ?? 0,
    totalOrders,
    totalPreorders,
    totalCustomers,
    pendingOrders,
    pendingPayments,
    weeklySales: weekly.map((w) => ({ label: dayLabel(w._id), value: w.value })),
    monthlySales: monthly.map((m) => ({ label: monthLabel(m._id), value: m.value })),
    yearlySales: yearly.map((y) => ({ label: y._id, value: y.value })),
    carRevenue: carStats?.revenue ?? 0,
    electronicsRevenue: electronicsStats?.revenue ?? 0,
    orderStats: ORDER_STATUSES.map((status) => ({
      label: STATUS_LABELS[status] ?? status,
      value: statusMap.get(status) ?? 0,
    })),
    customerGrowth: growthAgg.map((g) => ({
      label: monthLabel(g._id),
      value: g.value,
    })),
  };
}
