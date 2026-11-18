import { connectDB } from "@/lib/db";
import { handleApiError, ok, parsePagination } from "@/lib/api";
import { requireAdmin } from "@/lib/auth";
import { PERMISSIONS } from "@/lib/constants";
import { Coupon } from "@/models/Coupon";
import { couponSchema } from "@/lib/validators";
import { logActivity } from "@/services/activity";

export async function GET(request: Request) {
  try {
    await requireAdmin(PERMISSIONS.ORDERS);
    await connectDB();
    const { page, limit, skip } = parsePagination(request.url, 20);

    const [items, total] = await Promise.all([
      Coupon.find().sort({ createdAt: -1 }).skip(skip).limit(limit).lean(),
      Coupon.countDocuments(),
    ]);

    return ok({ items, total, page, limit, pages: Math.ceil(total / limit) || 1 });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function POST(request: Request) {
  try {
    const admin = await requireAdmin(PERMISSIONS.ORDERS);
    const data = couponSchema.parse(await request.json());

    await connectDB();
    const coupon = await Coupon.create({
      ...data,
      expiresAt: data.expiresAt ? new Date(data.expiresAt) : undefined,
      maxDiscount: data.maxDiscount ?? undefined,
      usageLimit: data.usageLimit ?? undefined,
    });

    await logActivity({
      actor: admin._id.toString(),
      actorName: admin.fullName,
      actorRole: admin.role,
      action: "coupon.create",
      module: "coupons",
      description: `Created coupon ${coupon.code}`,
      targetId: coupon._id.toString(),
    });

    return ok(coupon, 201);
  } catch (error) {
    return handleApiError(error);
  }
}
