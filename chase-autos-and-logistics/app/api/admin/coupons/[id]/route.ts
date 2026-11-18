import mongoose from "mongoose";
import { connectDB } from "@/lib/db";
import { fail, handleApiError, ok } from "@/lib/api";
import { requireAdmin } from "@/lib/auth";
import { PERMISSIONS } from "@/lib/constants";
import { Coupon } from "@/models/Coupon";
import { couponSchema } from "@/lib/validators";
import { logActivity } from "@/services/activity";

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const admin = await requireAdmin(PERMISSIONS.ORDERS);
    const { id } = await params;
    if (!mongoose.isValidObjectId(id)) return fail("Coupon not found.", 404);

    const data = couponSchema.partial().parse(await request.json());
    await connectDB();

    const coupon = await Coupon.findById(id);
    if (!coupon) return fail("Coupon not found.", 404);

    Object.assign(coupon, data);
    if (data.expiresAt === null) coupon.expiresAt = undefined;
    else if (data.expiresAt) coupon.expiresAt = new Date(data.expiresAt);
    await coupon.save();

    await logActivity({
      actor: admin._id.toString(),
      actorName: admin.fullName,
      actorRole: admin.role,
      action: "coupon.update",
      module: "coupons",
      description: `Updated coupon ${coupon.code}`,
      targetId: id,
    });

    return ok(coupon);
  } catch (error) {
    return handleApiError(error);
  }
}

export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const admin = await requireAdmin(PERMISSIONS.ORDERS);
    const { id } = await params;
    if (!mongoose.isValidObjectId(id)) return fail("Coupon not found.", 404);

    await connectDB();
    const coupon = await Coupon.findByIdAndDelete(id);
    if (!coupon) return fail("Coupon not found.", 404);

    await logActivity({
      actor: admin._id.toString(),
      actorName: admin.fullName,
      actorRole: admin.role,
      action: "coupon.delete",
      module: "coupons",
      description: `Deleted coupon ${coupon.code}`,
      targetId: id,
    });

    return ok({ deleted: true });
  } catch (error) {
    return handleApiError(error);
  }
}
