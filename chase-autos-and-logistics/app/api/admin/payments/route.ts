import { connectDB } from "@/lib/db";
import { handleApiError, ok, parsePagination } from "@/lib/api";
import { requireAdmin } from "@/lib/auth";
import { PERMISSIONS } from "@/lib/constants";
import { Payment } from "@/models/Payment";

export async function GET(request: Request) {
  try {
    await requireAdmin(PERMISSIONS.PAYMENTS);
    await connectDB();
    const { page, limit, skip, params } = parsePagination(request.url, 15);

    const query: Record<string, unknown> = {};
    const reference = params.get("q");
    if (reference) {
      query.reference = new RegExp(reference.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i");
    }
    const status = params.get("status");
    const purpose = params.get("purpose");
    if (status) query.status = status;
    if (purpose) query.purpose = purpose;

    const [items, total, totals] = await Promise.all([
      Payment.find(query).sort({ createdAt: -1 }).skip(skip).limit(limit).lean(),
      Payment.countDocuments(query),
      Payment.aggregate<{ collected: number; pending: number }>([
        {
          $group: {
            _id: null,
            collected: {
              $sum: { $cond: [{ $eq: ["$status", "success"] }, "$amount", 0] },
            },
            pending: {
              $sum: { $cond: [{ $eq: ["$status", "pending"] }, "$amount", 0] },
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
      collected: totals[0]?.collected ?? 0,
      pending: totals[0]?.pending ?? 0,
    });
  } catch (error) {
    return handleApiError(error);
  }
}
