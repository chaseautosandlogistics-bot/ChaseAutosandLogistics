import { connectDB } from "@/lib/db";
import { fail, handleApiError, ok } from "@/lib/api";
import { requireUser } from "@/lib/auth";
import { Wishlist } from "@/models/Wishlist";
import { getProductSnapshot, effectivePrice } from "@/services/pricing";

const bodySchema = {
  parse(input: unknown) {
    const data = input as { productType?: string; productId?: string };
    if (
      !data?.productType ||
      !["car", "electronics"].includes(data.productType) ||
      !data?.productId
    ) {
      throw new Error("A valid product reference is required.");
    }
    return {
      productType: data.productType as "car" | "electronics",
      productId: data.productId,
    };
  },
};

export async function GET() {
  try {
    const user = await requireUser();
    await connectDB();
    const wishlist = await Wishlist.findOne({ user: user._id }).lean();
    return ok({ items: wishlist?.items ?? [] });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function POST(request: Request) {
  try {
    const user = await requireUser();
    const { productType, productId } = bodySchema.parse(await request.json());

    await connectDB();
    const snapshot = await getProductSnapshot(productType, productId);
    if (!snapshot) return fail("Product not found.", 404);

    const wishlist =
      (await Wishlist.findOne({ user: user._id })) ||
      (await Wishlist.create({ user: user._id, items: [] }));

    const exists = wishlist.items.some(
      (i) => i.productId.toString() === productId
    );
    if (!exists) {
      wishlist.items.push({
        productType,
        productId,
        name: snapshot.name,
        slug: snapshot.slug,
        image: snapshot.image,
        price: effectivePrice(snapshot),
        addedAt: new Date(),
      } as never);
      await wishlist.save();
    }

    return ok({ items: wishlist.items }, 201);
  } catch (error) {
    return handleApiError(error);
  }
}

export async function DELETE(request: Request) {
  try {
    const user = await requireUser();
    const { searchParams } = new URL(request.url);
    const productId = searchParams.get("productId");
    if (!productId) return fail("productId is required.", 400);

    await connectDB();
    const wishlist = await Wishlist.findOne({ user: user._id });
    if (!wishlist) return fail("Wishlist is empty.", 404);

    wishlist.items = wishlist.items.filter(
      (i) => i.productId.toString() !== productId
    );
    await wishlist.save();

    return ok({ items: wishlist.items });
  } catch (error) {
    return handleApiError(error);
  }
}
