import { connectDB } from "@/lib/db";
import { fail, handleApiError, ok } from "@/lib/api";
import { requireUser } from "@/lib/auth";
import { Cart } from "@/models/Cart";
import { buildCartSummary } from "@/services/cart";

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ itemId: string }> }
) {
  try {
    const user = await requireUser();
    const { itemId } = await params;
    const { quantity } = (await request.json()) as { quantity?: number };

    if (!quantity || quantity < 1) {
      return fail("Quantity must be at least 1.", 400);
    }

    await connectDB();
    const cart = await Cart.findOne({ user: user._id });
    if (!cart) return fail("Cart is empty.", 404);

    const item = cart.items.find((i) => i._id!.toString() === itemId);
    if (!item) return fail("Cart item not found.", 404);

    item.quantity = Math.min(20, quantity);
    await cart.save();

    const summary = await buildCartSummary(user._id.toString());
    return ok(summary);
  } catch (error) {
    return handleApiError(error);
  }
}

export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ itemId: string }> }
) {
  try {
    const user = await requireUser();
    const { itemId } = await params;

    await connectDB();
    const cart = await Cart.findOne({ user: user._id });
    if (!cart) return fail("Cart is empty.", 404);

    cart.items = cart.items.filter((i) => i._id!.toString() !== itemId);
    await cart.save();

    const summary = await buildCartSummary(user._id.toString());
    return ok(summary);
  } catch (error) {
    return handleApiError(error);
  }
}
