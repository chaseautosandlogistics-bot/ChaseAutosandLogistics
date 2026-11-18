import mongoose from "mongoose";
import { connectDB } from "@/lib/db";
import { Order, type IOrder } from "@/models/Order";
import { Cart } from "@/models/Cart";
import { Car } from "@/models/Car";
import { ElectronicsProduct } from "@/models/ElectronicsProduct";
import { Coupon } from "@/models/Coupon";
import { computeTotals } from "@/services/pricing";
import { generateReference, formatNaira } from "@/lib/utils";
import { createNotification } from "@/services/notifications";
import { orderConfirmationEmail, sendEmail } from "@/lib/email";
import type { IUser } from "@/models/User";

export interface CheckoutInput {
  fullName: string;
  email: string;
  phone: string;
  street: string;
  city: string;
  state: string;
  country: string;
  postalCode?: string;
  notes?: string;
  couponCode?: string;
  paymentMethod?: string;
}

export async function createOrderFromCart(
  user: IUser,
  input: CheckoutInput,
  settings: {
    deliveryFee: number;
    freeDeliveryThreshold: number;
    preorderDepositPercent: number;
  }
): Promise<IOrder> {
  await connectDB();

  const cart = await Cart.findOne({ user: user._id });
  if (!cart || cart.items.length === 0) {
    throw new Error("Your cart is empty.");
  }

  // Cars and preorder items bypass instant checkout — they require a preorder.
  const directItems = cart.items.filter((item) => item.productType === "electronics");

  const totals = await computeTotals({
    items: directItems.map((item) => ({
      productType: item.productType,
      productId: item.productId.toString(),
      quantity: item.quantity,
    })),
    couponCode: input.couponCode,
    deliveryFee: settings.deliveryFee,
    freeDeliveryThreshold: settings.freeDeliveryThreshold,
    requireAvailable: true,
  });

  if (totals.lines.length === 0) {
    throw new Error(
      "Vehicles and preorder items require a preorder. Add available electronics to checkout or submit a preorder."
    );
  }

  const hasCar = totals.lines.some((l) => l.productType === "car");
  const hasElectronics = totals.lines.some((l) => l.productType === "electronics");
  const orderType: "car" | "electronics" | "mixed" =
    hasCar && hasElectronics ? "mixed" : hasCar ? "car" : "electronics";

  const order = await Order.create({
    orderNumber: generateReference("CA-ORD"),
    user: user._id,
    customer: {
      fullName: input.fullName,
      email: input.email,
      phone: input.phone,
    },
    items: totals.lines.map((line) => ({
      productType: line.productType,
      productId: line.productId,
      name: line.name,
      slug: line.slug,
      image: line.image,
      unitPrice: line.unitPrice,
      quantity: line.quantity,
      total: line.total,
      preorder: false,
    })),
    orderType,
    subtotal: totals.subtotal,
    deliveryFee: totals.deliveryFee,
    discount: totals.discount,
    couponCode: totals.couponCode,
    total: totals.total,
    status: "pending",
    paymentStatus: "pending",
    paymentMethod: input.paymentMethod || "paystack",
    shippingAddress: {
      street: input.street,
      city: input.city,
      state: input.state,
      country: input.country || "Nigeria",
      postalCode: input.postalCode,
    },
    notes: input.notes,
  });

  // Track coupon usage
  if (totals.couponCode) {
    await Coupon.updateOne(
      { code: totals.couponCode },
      { $inc: { usedCount: 1 } }
    );
  }

  // Remove only the checkout items from the cart.
  const orderedIds = new Set(totals.lines.map((l) => l.productId.toString()));
  cart.items = cart.items.filter(
    (item) => !orderedIds.has(item.productId.toString())
  );
  await cart.save();

  await createNotification({
    recipient: user._id.toString(),
    title: "Order received",
    message: `Your order ${order.orderNumber} has been created and is awaiting payment.`,
    type: "order",
    link: `/dashboard/orders/${order._id}`,
  });

  await sendEmail({
    to: order.customer.email,
    subject: `Order ${order.orderNumber} received`,
    html: orderConfirmationEmail({
      name: order.customer.fullName,
      orderNumber: order.orderNumber,
      total: formatNaira(order.total),
      status: "Pending payment",
    }),
  });

  return order;
}

export async function markOrderPaid(orderId: string, reference: string) {
  await connectDB();
  const order = await Order.findById(orderId);
  if (!order) throw new Error("Order not found.");
  if (order.paymentStatus === "success") return order;

  order.paymentStatus = "success";
  order.paymentReference = reference;
  if (order.status === "pending") order.status = "confirmed";
  await order.save();

  // Reduce stock for electronics items.
  for (const item of order.items) {
    if (item.productType === "electronics") {
      await ElectronicsProduct.updateOne(
        { _id: item.productId },
        { $inc: { stockQuantity: -item.quantity } }
      );
    }
  }

  await createNotification({
    recipient: order.user.toString(),
    title: "Payment confirmed",
    message: `Payment for order ${order.orderNumber} was successful.`,
    type: "payment",
    link: `/dashboard/orders/${order._id}`,
  });

  return order;
}

export async function getOrderForUser(
  orderId: string,
  userId: string
): Promise<IOrder | null> {
  if (!mongoose.isValidObjectId(orderId)) return null;
  await connectDB();
  return Order.findOne({ _id: orderId, user: userId });
}
