import { verifyWebhookSignature } from "@/lib/paystack";
import { verifyAndFulfillPayment } from "@/services/payments";

interface PaystackEvent {
  event?: string;
  data?: { reference?: string; status?: string };
}

/**
 * Paystack webhook receiver. The raw request body is signed with the secret key
 * so we validate the HMAC SHA-512 signature before processing anything.
 */
export async function POST(request: Request) {
  const rawBody = await request.text();
  const signature = request.headers.get("x-paystack-signature");

  if (!verifyWebhookSignature(rawBody, signature)) {
    return new Response("Invalid signature", { status: 401 });
  }

  try {
    const event = JSON.parse(rawBody) as PaystackEvent;

    if (event.event === "charge.success" && event.data?.reference) {
      await verifyAndFulfillPayment(event.data.reference);
    }

    return new Response(JSON.stringify({ received: true }), {
      status: 200,
      headers: { "Content-Type": "application/json" },
    });
  } catch (error) {
    console.error("[PAYSTACK_WEBHOOK_ERROR]", error);
    return new Response(JSON.stringify({ received: false }), {
      status: 200,
      headers: { "Content-Type": "application/json" },
    });
  }
}
