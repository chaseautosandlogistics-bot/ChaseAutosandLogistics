import { connectDB } from "@/lib/db";
import { Cart } from "@/models/Cart";
import { effectivePrice, getProductSnapshot, calculateCouponDiscount } from "@/services/pricing";
import { getSettingsSafe } from "@/lib/queries";
import type { CartSummaryDTO } from "@/types";

/** Builds a cart summary using live product prices (never trusts stored prices). */
export async function buildCartSummary(
  userId: string,
  couponCode?: string | null
): Promise<CartSummaryDTO> {
  await connectDB();
  const cart = await Cart.findOne({ user: userId });
  const items: CartSummaryDTO["items"] = [];

  if (cart) {
    for (const item of cart.items) {
      const snapshot = await getProductSnapshot(
        item.productType,
        item.productId.toString()
      );
      if (!snapshot) continue;
      const price = effectivePrice(snapshot);
      const quantity = item.quantity || 1;
      items.push({
        id: item._id!.toString(),
        productType: item.productType,
        productId: item.productId.toString(),
        name: snapshot.name,
        slug: snapshot.slug,
        image: snapshot.image,
        price,
        quantity,
        total: price * quantity,
        available: snapshot.availability === "available",
        preorder: snapshot.availability !== "available",
      });
    }
  }

  const subtotal = items.reduce((sum, item) => sum + item.total, 0);
  const settings = await getSettingsSafe();

  const hasCar = items.some((i) => i.productType === "car");
  const hasElectronics = items.some((i) => i.productType === "electronics");
  const orderType = hasCar && hasElectronics ? "mixed" : hasCar ? "car" : "electronics";

  const { discount, code } = await calculateCouponDiscount({
    code: couponCode,
    subtotal,
    orderType: orderType as "car" | "electronics" | "mixed",
  });

  let deliveryFee = items.length ? settings.deliveryFee : 0;
  if (
    settings.freeDeliveryThreshold > 0 &&
    subtotal >= settings.freeDeliveryThreshold
  ) {
    deliveryFee = 0;
  }

  return {
    items,
    subtotal,
    deliveryFee,
    discount,
    total: Math.max(0, subtotal - discount) + deliveryFee,
    couponCode: code,
    count: items.reduce((sum, item) => sum + item.quantity, 0),
  };
}
