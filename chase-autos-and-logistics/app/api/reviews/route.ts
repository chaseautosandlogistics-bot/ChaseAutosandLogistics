import { connectDB } from "@/lib/db";
import { fail, handleApiError, ok, parsePagination } from "@/lib/api";
import { requireUser } from "@/lib/auth";
import { reviewSchema } from "@/lib/validators";
import { Review } from "@/models/Review";
import { getProductSnapshot } from "@/services/pricing";
import { syncProductRating } from "@/services/catalog";

export async function GET(request: Request) {
  try {
    const { params } = parsePagination(request.url, 20);
    const productType = params.get("productType") as "car" | "electronics" | null;
    const productId = params.get("productId");
    if (!productType || !productId) {
      return fail("productType and productId are required.", 400);
    }

    await connectDB();
    const [items, total] = await Promise.all([
      Review.find({ productType, productId, status: "approved" })
        .sort({ createdAt: -1 })
        .limit(50)
        .lean(),
      Review.countDocuments({ productType, productId, status: "approved" }),
    ]);

    return ok({ items, total });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function POST(request: Request) {
  try {
    const user = await requireUser();
    const data = reviewSchema.parse(await request.json());

    await connectDB();
    const snapshot = await getProductSnapshot(data.productType, data.productId);
    if (!snapshot) return fail("Product not found.", 404);

    const existing = await Review.findOne({
      user: user._id,
      productType: data.productType,
      productId: data.productId,
    });
    if (existing) return fail("You have already reviewed this product.", 409);

    const review = await Review.create({
      user: user._id,
      userName: user.fullName,
      productType: data.productType,
      productId: data.productId,
      productName: snapshot.name,
      rating: data.rating,
      title: data.title,
      comment: data.comment,
      status: "pending",
    });

    return ok({ id: review._id.toString(), status: review.status }, 201);
  } catch (error) {
    return handleApiError(error);
  }
}

export async function PATCH(request: Request) {
  try {
    await requireUser();
    const { productType, productId } = (await request.json()) as {
      productType?: "car" | "electronics";
      productId?: string;
    };
    if (!productType || !productId) {
      return fail("productType and productId are required.", 400);
    }
    await syncProductRating(productType, productId);
    return ok({ synced: true });
  } catch (error) {
    return handleApiError(error);
  }
}
