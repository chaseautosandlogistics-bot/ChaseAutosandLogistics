import { connectDB } from "@/lib/db";
import { handleApiError, ok } from "@/lib/api";
import { requireUser } from "@/lib/auth";
import { Order } from "@/models/Order";
import { Preorder } from "@/models/Preorder";
import { SupportTicket } from "@/models/SupportTicket";
import { Notification } from "@/models/Notification";
import type { DashboardStatsDTO } from "@/types";

export async function GET() {
  try {
    const user = await requireUser();
    await connectDB();

    const [
      totalOrders,
      carOrders,
      electronicsOrders,
      activePreorders,
      openTickets,
      unreadNotifications,
      spentAgg,
      pendingOrders,
    ] = await Promise.all([
      Order.countDocuments({ user: user._id }),
      Order.countDocuments({ user: user._id, orderType: "car" }),
      Order.countDocuments({ user: user._id, orderType: "electronics" }),
      Preorder.countDocuments({
        user: user._id,
        status: { $nin: ["delivered", "cancelled", "refunded"] },
      }),
      SupportTicket.countDocuments({
        user: user._id,
        status: { $nin: ["resolved", "closed"] },
      }),
      Notification.countDocuments({ recipient: user._id, read: false }),
      Order.aggregate<{ total: number }>([
        { $match: { user: user._id, paymentStatus: "success" } },
        { $group: { _id: null, total: { $sum: "$total" } } },
      ]),
      Order.countDocuments({ user: user._id, paymentStatus: "pending" }),
    ]);

    const stats: DashboardStatsDTO & {
      totalOrders: number;
      unreadNotifications: number;
    } = {
      totalCarOrders: carOrders,
      totalElectronicsOrders: electronicsOrders,
      activePreorders,
      totalSpent: spentAgg[0]?.total ?? 0,
      pendingPayments: pendingOrders,
      openTickets,
      totalOrders,
      unreadNotifications,
    };

    return ok(stats);
  } catch (error) {
    return handleApiError(error);
  }
}
