import { connectDB } from "@/lib/db";
import { fail, handleApiError, ok } from "@/lib/api";
import { requireUser } from "@/lib/auth";
import { cartItemSchema } from "@/lib/validators";
import { Cart } from "@/models/Cart";
import { getProductSnapshot, effectivePrice } from "@/services/pricing";
import { buildCartSummary } from "@/services/cart";

export async function GET() {
  try {
    const user = await requireUser();
    const summary = await buildCartSummary(user._id.toString());
    return ok(summary);
  } catch (error) {
    return handleApiError(error);
  }
}

export async function POST(request: Request) {
  try {
    const user = await requireUser();
    const body = await request.json();
    const { productType, productId, quantity } = cartItemSchema.parse(body);

    await connectDB();
    const snapshot = await getProductSnapshot(productType, productId);
    if (!snapshot) return fail("Product not found.", 404);
    if (snapshot.availability === "out_of_stock") {
      return fail("This product is currently out of stock.", 400);
    }

    const cart =
      (await Cart.findOne({ user: user._id })) ||
      (await Cart.create({ user: user._id, items: [] }));

    const existing = cart.items.find(
      (item) =>
        item.productId.toString() === productId &&
        item.productType === productType
    );

    if (existing) {
      existing.quantity = Math.min(20, existing.quantity + quantity);
      existing.price = effectivePrice(snapshot);
      existing.available = snapshot.availability === "available";
    } else {
      cart.items.push({
        productType,
        productId,
        name: snapshot.name,
        slug: snapshot.slug,
        image: snapshot.image,
        price: effectivePrice(snapshot),
        quantity,
        available: snapshot.availability === "available",
        preorder: snapshot.availability !== "available",
      } as never);
    }

    await cart.save();
    const summary = await buildCartSummary(user._id.toString());
    return ok(summary, 201);
  } catch (error) {
    return handleApiError(error);
  }
}

export async function DELETE() {
  try {
    const user = await requireUser();
    await connectDB();
    await Cart.updateOne({ user: user._id }, { items: [] });
    return ok({ cleared: true });
  } catch (error) {
    return handleApiError(error);
  }
}
