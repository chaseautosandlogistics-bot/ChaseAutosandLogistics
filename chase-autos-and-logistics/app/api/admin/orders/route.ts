import { connectDB } from "@/lib/db";
import { handleApiError, ok, parsePagination } from "@/lib/api";
import { requireAdmin } from "@/lib/auth";
import { PERMISSIONS } from "@/lib/constants";
import { Order } from "@/models/Order";

export async function GET(request: Request) {
  try {
    await requireAdmin(PERMISSIONS.ORDERS);
    await connectDB();
    const { page, limit, skip, params } = parsePagination(request.url, 15);

    const query: Record<string, unknown> = {};
    const q = params.get("q");
    if (q) {
      const rx = new RegExp(q.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i");
      query.$or = [
        { orderNumber: rx },
        { "customer.fullName": rx },
        { "customer.email": rx },
      ];
    }
    const status = params.get("status");
    const paymentStatus = params.get("paymentStatus");
    const orderType = params.get("type");
    if (status) query.status = status;
    if (paymentStatus) query.paymentStatus = paymentStatus;
    if (orderType) query.orderType = orderType;

    const [items, total, totals] = await Promise.all([
      Order.find(query).sort({ createdAt: -1 }).skip(skip).limit(limit).lean(),
      Order.countDocuments(query),
      Order.aggregate<{ revenue: number; pending: number }>([
        {
          $group: {
            _id: null,
            revenue: {
              $sum: { $cond: [{ $eq: ["$paymentStatus", "success"] }, "$total", 0] },
            },
            pending: {
              $sum: { $cond: [{ $eq: ["$paymentStatus", "pending"] }, 1, 0] },
            },
          },
        },
      ]),
    ]);

    return ok({
      items,
      total,
      page,
      limit,
      pages: Math.ceil(total / limit) || 1,
      revenue: totals[0]?.revenue ?? 0,
      pendingOrders: totals[0]?.pending ?? 0,
    });
  } catch (error) {
    return handleApiError(error);
  }
}
