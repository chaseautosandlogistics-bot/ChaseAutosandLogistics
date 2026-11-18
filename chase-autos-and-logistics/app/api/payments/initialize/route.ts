import { fail, handleApiError, ok } from "@/lib/api";
import { requireUser } from "@/lib/auth";
import {
  getOrderAmount,
  getPreorderAmount,
  initializePayment,
} from "@/services/payments";

interface Payload {
  purpose?: "order" | "preorder";
  orderId?: string;
  preorderId?: string;
  kind?: "deposit" | "balance";
}

export async function POST(request: Request) {
  try {
    const user = await requireUser();
    const body = (await request.json()) as Payload;
    const userId = user._id.toString();

    if (body.purpose === "order") {
      if (!body.orderId) return fail("An order reference is required.", 400);
      const order = await getOrderAmount(body.orderId, userId);
      const result = await initializePayment({
        userId,
        email: user.email,
        purpose: "order",
        orderId: order._id.toString(),
        amount: order.total,
        metadata: { orderNumber: order.orderNumber },
      });
      return ok(result);
    }

    if (body.purpose === "preorder") {
      if (!body.preorderId) return fail("A preorder reference is required.", 400);
      const kind = body.kind === "balance" ? "balance" : "deposit";
      const { preorder, amount } = await getPreorderAmount(
        body.preorderId,
        userId,
        kind
      );
      const result = await initializePayment({
        userId,
        email: user.email,
        purpose: kind === "deposit" ? "preorder_deposit" : "preorder_balance",
        preorderId: preorder._id.toString(),
        amount,
        metadata: { preorderReference: preorder.reference, kind },
      });
      return ok(result);
    }

    return fail("A valid payment purpose is required.", 400);
  } catch (error) {
    return handleApiError(error);
  }
}
