import { connectDB } from "@/lib/db";
import { fail, handleApiError, ok, parsePagination } from "@/lib/api";
import { requireAdmin } from "@/lib/auth";
import { PERMISSIONS } from "@/lib/constants";
import { Review } from "@/models/Review";
import { syncProductRating } from "@/services/catalog";
import { logActivity } from "@/services/activity";

export async function GET(request: Request) {
  try {
    await requireAdmin(PERMISSIONS.REVIEWS);
    await connectDB();
    const { page, limit, skip, params } = parsePagination(request.url, 15);

    const query: Record<string, unknown> = {};
    const status = params.get("status");
    const productType = params.get("productType");
    if (status) query.status = status;
    if (productType) query.productType = productType;

    const [items, total, pending] = await Promise.all([
      Review.find(query).sort({ createdAt: -1 }).skip(skip).limit(limit).lean(),
      Review.countDocuments(query),
      Review.countDocuments({ status: "pending" }),
    ]);

    return ok({ items, total, page, limit, pages: Math.ceil(total / limit) || 1, pending });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function PATCH(request: Request) {
  try {
    const admin = await requireAdmin(PERMISSIONS.REVIEWS);
    const body = (await request.json()) as {
      id?: string;
      status?: "approved" | "rejected";
    };
    if (!body.id || !body.status) return fail("A review and status are required.", 400);

    await connectDB();
    const review = await Review.findByIdAndUpdate(
      body.id,
      { status: body.status },
      { new: true }
    );
    if (!review) return fail("Review not found.", 404);

    await syncProductRating(review.productType, review.productId.toString());

    await logActivity({
      actor: admin._id.toString(),
      actorName: admin.fullName,
      actorRole: admin.role,
      action: "review.moderate",
      module: "reviews",
      description: `${body.status} review for ${review.productName}`,
      targetId: body.id,
    });

    return ok(review);
  } catch (error) {
    return handleApiError(error);
  }
}

export async function DELETE(request: Request) {
  try {
    const admin = await requireAdmin(PERMISSIONS.REVIEWS);
    const { searchParams } = new URL(request.url);
    const id = searchParams.get("id");
    if (!id) return fail("A review id is required.", 400);

    await connectDB();
    const review = await Review.findByIdAndDelete(id);
    if (!review) return fail("Review not found.", 404);
    await syncProductRating(review.productType, review.productId.toString());

    await logActivity({
      actor: admin._id.toString(),
      actorName: admin.fullName,
      actorRole: admin.role,
      action: "review.delete",
      module: "reviews",
      description: `Deleted review for ${review.productName}`,
      targetId: id,
    });

    return ok({ deleted: true });
  } catch (error) {
    return handleApiError(error);
  }
}
