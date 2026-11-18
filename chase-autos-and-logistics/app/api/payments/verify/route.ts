import { fail, handleApiError, ok } from "@/lib/api";
import { verifyAndFulfillPayment } from "@/services/payments";

/** Called by the client after the Paystack redirect to confirm payment. */
export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const reference = searchParams.get("reference");
    if (!reference) return fail("A payment reference is required.", 400);

    const { payment, alreadyProcessed } = await verifyAndFulfillPayment(reference);

    return ok({
      reference: payment.reference,
      status: payment.status,
      purpose: payment.purpose,
      order: payment.order?.toString(),
      preorder: payment.preorder?.toString(),
      alreadyProcessed,
    });
  } catch (error) {
    if (error instanceof Error) {
      return fail(error.message, 400);
    }
    return handleApiError(error);
  }
}

export const POST = GET;
