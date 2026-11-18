import { connectDB } from "@/lib/db";
import { Payment } from "@/models/Payment";
import { Order } from "@/models/Order";
import { Preorder } from "@/models/Preorder";
import {
  generatePaystackReference,
  initializeTransaction,
  verifyTransaction,
} from "@/lib/paystack";
import { markOrderPaid } from "@/services/orders";
import { recordPreorderPayment } from "@/services/preorders";
import { createNotification, notifyAllStaff } from "@/services/notifications";

type Purpose = "order" | "preorder_deposit" | "preorder_balance";

export async function initializePayment(params: {
  userId: string;
  email: string;
  purpose: Purpose;
  orderId?: string;
  preorderId?: string;
  amount: number;
  metadata?: Record<string, unknown>;
}) {
  await connectDB();

  const reference = generatePaystackReference(
    params.purpose === "order" ? "CA-ORD" : "CA-PRE"
  );

  const payment = await Payment.create({
    reference,
    user: params.userId,
    order: params.orderId,
    preorder: params.preorderId,
    purpose: params.purpose,
    amount: params.amount,
    status: "pending",
    method: "paystack",
    metadata: params.metadata,
  });

  const appUrl = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";

  try {
    const init = await initializeTransaction({
      email: params.email,
      amount: params.amount,
      reference,
      callbackUrl: `${appUrl}/payment/callback?reference=${reference}`,
      metadata: {
        purpose: params.purpose,
        orderId: params.orderId,
        preorderId: params.preorderId,
        ...params.metadata,
      },
    });

    payment.authorizationUrl = init.authorization_url;
    await payment.save();

    return {
      reference,
      authorizationUrl: init.authorization_url,
      accessCode: init.access_code,
      amount: params.amount,
    };
  } catch (error) {
    payment.status = "failed";
    payment.gatewayResponse = (error as Error).message;
    await payment.save();
    throw error;
  }
}

/**
 * Verifies a transaction directly with Paystack and fulfils the related
 * order/preorder. Idempotent: repeated calls never double-process a payment.
 */
export async function verifyAndFulfillPayment(reference: string) {
  await connectDB();

  const payment = await Payment.findOne({ reference });
  if (!payment) {
    throw new Error("Payment record not found.");
  }

  // Idempotency guard.
  if (payment.status === "success" && payment.verifiedAt) {
    return { payment, alreadyProcessed: true };
  }

  const result = await verifyTransaction(reference);
  if (!result.status || result.data?.status !== "success") {
    payment.status = result.data?.status === "failed" ? "failed" : "abandoned";
    payment.gatewayResponse = result.message;
    await payment.save();
    throw new Error(result.message || "Payment was not successful.");
  }

  const paidAmount = (result.data.amount || 0) / 100;
  // Guard against amount tampering.
  if (paidAmount + 0.01 < payment.amount) {
    payment.status = "failed";
    payment.gatewayResponse = "Amount mismatch";
    await payment.save();
    throw new Error("Paid amount does not match the expected amount.");
  }

  payment.status = "success";
  payment.verifiedAt = new Date();
  payment.paidAt = result.data.paid_at ? new Date(result.data.paid_at) : new Date();
  payment.channel = result.data.channel;
  payment.gatewayResponse = result.data.gateway_response;
  await payment.save();

  if (payment.purpose === "order" && payment.order) {
    await markOrderPaid(payment.order.toString(), reference);
  }

  if (payment.preorder) {
    await recordPreorderPayment({
      preorderId: payment.preorder.toString(),
      amount: paidAmount,
      kind: payment.purpose === "preorder_deposit" ? "deposit" : "balance",
      reference,
    });
  }

  await notifyAllStaff({
    title: "Payment received",
    message: `Payment ${reference} of ₦${paidAmount.toLocaleString()} was verified successfully.`,
    type: "payment",
    link: "/admin/payments",
  });

  return { payment, alreadyProcessed: false };
}

export async function getPaymentByReference(reference: string) {
  await connectDB();
  return Payment.findOne({ reference });
}

export async function getOrderAmount(orderId: string, userId: string) {
  await connectDB();
  const order = await Order.findOne({ _id: orderId, user: userId });
  if (!order) throw new Error("Order not found.");
  if (order.paymentStatus === "success") {
    throw new Error("This order has already been paid for.");
  }
  return order;
}

export async function getPreorderAmount(
  preorderId: string,
  userId: string,
  kind: "deposit" | "balance"
) {
  await connectDB();
  const preorder = await Preorder.findOne({ _id: preorderId, user: userId });
  if (!preorder) throw new Error("Preorder not found.");

  if (kind === "deposit") {
    if (preorder.amountPaid > 0) {
      throw new Error("The deposit for this preorder has already been paid.");
    }
    return { preorder, amount: preorder.depositAmount };
  }

  if (preorder.outstandingBalance <= 0) {
    throw new Error("This preorder has been fully paid.");
  }
  return { preorder, amount: preorder.outstandingBalance };
}

export async function createManualNotification(
  userId: string,
  title: string,
  message: string
) {
  await createNotification({ recipient: userId, title, message, type: "payment" });
}
