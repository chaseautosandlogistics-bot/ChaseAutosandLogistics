import mongoose from "mongoose";
import { connectDB } from "@/lib/db";
import { Preorder } from "@/models/Preorder";
import { Cart } from "@/models/Cart";
import { getProductSnapshot, effectivePrice } from "@/services/pricing";
import { generateReference, formatNaira } from "@/lib/utils";
import { createNotification, notifyAllStaff } from "@/services/notifications";
import { preorderConfirmationEmail, sendEmail } from "@/lib/email";
import type { ProductType } from "@/lib/constants";
import type { IUser } from "@/models/User";

export interface PreorderInput {
  productType: ProductType;
  productId: string;
  quantity: number;
  notes?: string;
}

export async function createPreorder(
  user: IUser,
  input: PreorderInput,
  defaultDepositPercent: number
) {
  await connectDB();

  if (!mongoose.isValidObjectId(input.productId)) {
    throw new Error("Invalid product reference.");
  }

  const snapshot = await getProductSnapshot(input.productType, input.productId);
  if (!snapshot) throw new Error("Product not found.");
  if (!snapshot.preorderEnabled) {
    throw new Error("This product is not available for preorder.");
  }

  const quantity = Math.max(1, Math.min(input.quantity || 1, 10));
  const unitPrice = effectivePrice(snapshot);
  const totalPrice = unitPrice * quantity;
  const depositPercent = snapshot.preorderDepositPercent || defaultDepositPercent;
  const depositAmount = Math.round((totalPrice * depositPercent) / 100);

  const preorder = await Preorder.create({
    reference: generateReference("CA-PRE"),
    user: user._id,
    customer: {
      fullName: user.fullName,
      email: user.email,
      phone: user.phone,
    },
    productType: input.productType,
    productId: input.productId,
    productName: snapshot.name,
    productSlug: snapshot.slug,
    productImage: snapshot.image,
    quantity,
    unitPrice,
    totalPrice,
    depositAmount,
    amountPaid: 0,
    outstandingBalance: totalPrice,
    status: "awaiting_payment",
    paymentStatus: "pending",
    estimatedDelivery: snapshot.estimatedDelivery,
    notes: input.notes,
  });

  // Remove the item from the cart if present.
  const cart = await Cart.findOne({ user: user._id });
  if (cart) {
    cart.items = cart.items.filter(
      (item) => item.productId.toString() !== input.productId
    );
    await cart.save();
  }

  await createNotification({
    recipient: user._id.toString(),
    title: "Preorder submitted",
    message: `Your preorder ${preorder.reference} for ${preorder.productName} is awaiting your deposit payment.`,
    type: "preorder",
    link: `/dashboard/preorders/${preorder._id}`,
  });

  await notifyAllStaff({
    title: "New preorder received",
    message: `${preorder.customer.fullName} submitted preorder ${preorder.reference}.`,
    type: "preorder",
    link: `/admin/preorders`,
  });

  await sendEmail({
    to: preorder.customer.email,
    subject: `Preorder ${preorder.reference} received`,
    html: preorderConfirmationEmail({
      name: preorder.customer.fullName,
      reference: preorder.reference,
      productName: preorder.productName,
      deposit: formatNaira(preorder.depositAmount),
      balance: formatNaira(preorder.outstandingBalance),
    }),
  });

  return preorder;
}

export async function getPreorderForUser(
  preorderId: string,
  userId: string
) {
  if (!mongoose.isValidObjectId(preorderId)) return null;
  await connectDB();
  return Preorder.findOne({ _id: preorderId, user: userId });
}

/** Record a successful deposit or balance payment on a preorder. */
export async function recordPreorderPayment(params: {
  preorderId: string;
  amount: number;
  kind: "deposit" | "balance";
  reference: string;
}) {
  await connectDB();
  const preorder = await Preorder.findById(params.preorderId);
  if (!preorder) throw new Error("Preorder not found.");

  const already = preorder.amountPaid || 0;
  const paid = Math.min(preorder.totalPrice, already + params.amount);

  preorder.amountPaid = paid;
  preorder.outstandingBalance = Math.max(0, preorder.totalPrice - paid);
  preorder.paymentStatus = "success";

  if (params.kind === "deposit" && preorder.status === "awaiting_payment") {
    preorder.status = "confirmed";
  }
  if (preorder.outstandingBalance === 0 && preorder.status !== "delivered") {
    preorder.status = "processing";
  }
  await preorder.save();

  await createNotification({
    recipient: preorder.user.toString(),
    title: "Preorder payment received",
    message: `We received ${formatNaira(params.amount)} for preorder ${preorder.reference}. Outstanding balance: ${formatNaira(preorder.outstandingBalance)}.`,
    type: "payment",
    link: `/dashboard/preorders/${preorder._id}`,
  });

  return preorder;
}
