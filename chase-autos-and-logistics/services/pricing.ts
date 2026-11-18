import mongoose from "mongoose";
import { Car } from "@/models/Car";
import { ElectronicsProduct } from "@/models/ElectronicsProduct";
import { Coupon } from "@/models/Coupon";
import type { ProductType } from "@/lib/constants";

export interface ResolvedLine {
  productType: ProductType;
  productId: mongoose.Types.ObjectId;
  name: string;
  slug: string;
  image?: string;
  unitPrice: number;
  quantity: number;
  total: number;
  preorder: boolean;
  available: boolean;
}

export interface ProductSnapshot {
  name: string;
  slug: string;
  image?: string;
  price: number;
  discountedPrice?: number;
  availability: string;
  stockQuantity: number;
  preorderEnabled: boolean;
  preorderDepositPercent: number;
  estimatedDelivery?: string;
}

export function effectivePrice(snapshot: ProductSnapshot): number {
  const base = snapshot.discountedPrice && snapshot.discountedPrice > 0
    ? snapshot.discountedPrice
    : snapshot.price;
  return base;
}

/** Fetch a product snapshot from the correct collection. */
export async function getProductSnapshot(
  productType: ProductType,
  productId: string | mongoose.Types.ObjectId
): Promise<ProductSnapshot | null> {
  if (!mongoose.isValidObjectId(productId)) return null;
  const model = productType === "car" ? Car : ElectronicsProduct;
  const doc = await (model as typeof Car).findById(productId).lean();
  if (!doc) return null;
  return {
    name: doc.name,
    slug: doc.slug,
    image: doc.images?.[0],
    price: doc.price,
    discountedPrice: doc.discountedPrice,
    availability: doc.availability,
    stockQuantity: doc.stockQuantity ?? 0,
    preorderEnabled: doc.preorderEnabled ?? false,
    preorderDepositPercent: doc.preorderDepositPercent ?? 30,
    estimatedDelivery: doc.estimatedDelivery,
  };
}

export interface CartTotals {
  lines: ResolvedLine[];
  subtotal: number;
  deliveryFee: number;
  discount: number;
  total: number;
  couponCode?: string;
  hasPreorder: boolean;
}

export async function calculateCouponDiscount(params: {
  code?: string | null;
  subtotal: number;
  orderType: "car" | "electronics" | "mixed";
}): Promise<{ discount: number; code?: string; error?: string }> {
  if (!params.code) return { discount: 0 };

  const coupon = await Coupon.findOne({ code: params.code.toUpperCase() });
  if (!coupon || !coupon.active) {
    return { discount: 0, error: "Invalid or inactive coupon code." };
  }
  if (coupon.expiresAt && coupon.expiresAt.getTime() < Date.now()) {
    return { discount: 0, error: "This coupon has expired." };
  }
  if (coupon.usageLimit && coupon.usedCount >= coupon.usageLimit) {
    return { discount: 0, error: "This coupon has reached its usage limit." };
  }
  if (params.subtotal < coupon.minOrder) {
    return {
      discount: 0,
      error: `Minimum order of ₦${coupon.minOrder.toLocaleString()} required for this coupon.`,
    };
  }
  if (coupon.appliesTo !== "all" && coupon.appliesTo !== params.orderType) {
    return {
      discount: 0,
      error: "This coupon does not apply to the items in your cart.",
    };
  }

  let discount =
    coupon.type === "percentage"
      ? (params.subtotal * coupon.value) / 100
      : coupon.value;

  if (coupon.maxDiscount) {
    discount = Math.min(discount, coupon.maxDiscount);
  }
  discount = Math.min(discount, params.subtotal);

  return { discount: Math.round(discount), code: coupon.code };
}

export async function computeTotals(params: {
  items: { productType: ProductType; productId: string; quantity: number }[];
  couponCode?: string | null;
  deliveryFee: number;
  freeDeliveryThreshold?: number;
  requireAvailable?: boolean;
}): Promise<CartTotals> {
  const lines: ResolvedLine[] = [];
  let hasPreorder = false;

  for (const item of params.items) {
    const snapshot = await getProductSnapshot(item.productType, item.productId);
    if (!snapshot) continue;

    const preorder = snapshot.availability !== "available";
    if (preorder) hasPreorder = true;
    if (params.requireAvailable && preorder) {
      throw new Error(
        `"${snapshot.name}" is not available for direct purchase. Please preorder instead.`
      );
    }

    const unitPrice = effectivePrice(snapshot);
    const quantity = Math.max(1, Math.min(item.quantity, 20));
    lines.push({
      productType: item.productType,
      productId: new mongoose.Types.ObjectId(item.productId),
      name: snapshot.name,
      slug: snapshot.slug,
      image: snapshot.image,
      unitPrice,
      quantity,
      total: unitPrice * quantity,
      preorder,
      available: snapshot.availability === "available",
    });
  }

  const subtotal = lines.reduce((sum, line) => sum + line.total, 0);

  const hasCar = lines.some((l) => l.productType === "car");
  const hasElectronics = lines.some((l) => l.productType === "electronics");
  const orderType: "car" | "electronics" | "mixed" =
    hasCar && hasElectronics ? "mixed" : hasCar ? "car" : "electronics";

  const { discount, code, error } = await calculateCouponDiscount({
    code: params.couponCode,
    subtotal,
    orderType,
  });
  if (error) throw new Error(error);

  let deliveryFee = params.deliveryFee;
  if (
    params.freeDeliveryThreshold &&
    params.freeDeliveryThreshold > 0 &&
    subtotal >= params.freeDeliveryThreshold
  ) {
    deliveryFee = 0;
  }

  const total = Math.max(0, subtotal - discount) + deliveryFee;

  return {
    lines,
    subtotal,
    deliveryFee,
    discount,
    total,
    couponCode: code,
    hasPreorder,
  };
}
