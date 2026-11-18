import { connectDB } from "@/lib/db";
import { handleApiError, ok, parsePagination } from "@/lib/api";
import { requireAdmin } from "@/lib/auth";
import { PERMISSIONS } from "@/lib/constants";
import { Preorder } from "@/models/Preorder";

export async function GET(request: Request) {
  try {
    await requireAdmin(PERMISSIONS.PREORDERS);
    await connectDB();
    const { page, limit, skip, params } = parsePagination(request.url, 15);

    const query: Record<string, unknown> = {};
    const q = params.get("q");
    if (q) {
      const rx = new RegExp(q.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i");
      query.$or = [
        { reference: rx },
        { productName: rx },
        { "customer.fullName": rx },
        { "customer.email": rx },
      ];
    }
    const status = params.get("status");
    const paymentStatus = params.get("paymentStatus");
    if (status) query.status = status;
    if (paymentStatus) query.paymentStatus = paymentStatus;

    const [items, total, cancellations] = await Promise.all([
      Preorder.find(query).sort({ createdAt: -1 }).skip(skip).limit(limit).lean(),
      Preorder.countDocuments(query),
      Preorder.countDocuments({ cancellationRequested: true, status: { $nin: ["cancelled"] } }),
    ]);

    return ok({
      items,
      total,
      page,
      limit,
      pages: Math.ceil(total / limit) || 1,
      cancellations,
    });
  } catch (error) {
    return handleApiError(error);
  }
}
