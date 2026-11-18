import { fail, handleApiError, ok } from "@/lib/api";
import { connectDB } from "@/lib/db";
import { ElectronicsProduct } from "@/models/ElectronicsProduct";
import { getProductBySlug, getRelatedProducts, toProductCard } from "@/services/catalog";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ slug: string }> }
) {
  try {
    const { slug } = await params;
    const product = await getProductBySlug("electronics", slug);
    if (!product || !(product as { published?: boolean }).published) {
      return fail("Product not found.", 404);
    }

    await connectDB();
    await ElectronicsProduct.updateOne({ slug }, { $inc: { views: 1 } });

    const related = await getRelatedProducts(
      "electronics",
      (product as { category: string }).category,
      (product as { _id: { toString(): string } })._id.toString()
    );

    return ok({
      product: toProductCard(product as never, "electronics"),
      detail: product,
      related,
    });
  } catch (error) {
    return handleApiError(error);
  }
}
