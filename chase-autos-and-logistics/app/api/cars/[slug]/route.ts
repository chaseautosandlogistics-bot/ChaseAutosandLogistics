import { fail, handleApiError, ok } from "@/lib/api";
import { getProductBySlug, getRelatedProducts, toProductCard } from "@/services/catalog";
import { connectDB } from "@/lib/db";
import { Car } from "@/models/Car";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ slug: string }> }
) {
  try {
    const { slug } = await params;
    const car = await getProductBySlug("car", slug);
    if (!car || !(car as { published?: boolean }).published) {
      return fail("Vehicle not found.", 404);
    }

    await connectDB();
    await Car.updateOne({ slug }, { $inc: { views: 1 } });

    const related = await getRelatedProducts(
      "car",
      (car as { category: string }).category,
      (car as { _id: { toString(): string } })._id.toString()
    );

    return ok({
      product: toProductCard(car as never, "car"),
      detail: car,
      related,
    });
  } catch (error) {
    return handleApiError(error);
  }
}
