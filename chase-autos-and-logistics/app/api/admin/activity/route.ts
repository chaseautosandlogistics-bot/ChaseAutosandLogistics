import { connectDB } from "@/lib/db";
import { handleApiError, ok, parsePagination } from "@/lib/api";
import { requireAdmin } from "@/lib/auth";
import { PERMISSIONS } from "@/lib/constants";
import { ActivityLog } from "@/models/ActivityLog";

export async function GET(request: Request) {
  try {
    await requireAdmin(PERMISSIONS.ACTIVITY);
    await connectDB();
    const { page, limit, skip, params } = parsePagination(request.url, 20);

    const query: Record<string, unknown> = {};
    const module = params.get("module");
    const q = params.get("q");
    if (module) query.module = module;
    if (q) {
      const rx = new RegExp(q.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i");
      query.$or = [{ description: rx }, { actorName: rx }, { action: rx }];
    }

    const [items, total] = await Promise.all([
      ActivityLog.find(query).sort({ createdAt: -1 }).skip(skip).limit(limit).lean(),
      ActivityLog.countDocuments(query),
    ]);

    return ok({ items, total, page, limit, pages: Math.ceil(total / limit) || 1 });
  } catch (error) {
    return handleApiError(error);
  }
}
