import crypto from "crypto";

const PAYSTACK_BASE = "https://api.paystack.co";

function getSecretKey(): string {
  const key = process.env.PAYSTACK_SECRET_KEY;
  if (!key) {
    throw new Error("PAYSTACK_SECRET_KEY is not configured.");
  }
  return key;
}

export interface PaystackInitResult {
  authorization_url: string;
  access_code: string;
  reference: string;
}

export interface PaystackVerifyResult {
  status: boolean;
  message: string;
  data?: {
    status: string;
    reference: string;
    amount: number;
    currency: string;
    channel?: string;
    paid_at?: string;
    gateway_response?: string;
    customer?: { email?: string };
  };
}

async function paystackFetch<T>(
  path: string,
  init?: RequestInit
): Promise<T> {
  const response = await fetch(`${PAYSTACK_BASE}${path}`, {
    ...init,
    headers: {
      Authorization: `Bearer ${getSecretKey()}`,
      "Content-Type": "application/json",
      ...(init?.headers || {}),
    },
    cache: "no-store",
  });

  const json = (await response.json().catch(() => ({}))) as T & {
    status?: boolean;
    message?: string;
  };

  if (!response.ok) {
    throw new Error(
      (json as { message?: string }).message ||
        `Paystack request failed with status ${response.status}`
    );
  }

  return json;
}

/** Initialise a transaction. Amount must be in the smallest currency unit (kobo). */
export async function initializeTransaction(params: {
  email: string;
  amount: number;
  reference: string;
  callbackUrl: string;
  metadata?: Record<string, unknown>;
}): Promise<PaystackInitResult> {
  const payload = {
    email: params.email,
    amount: Math.round(params.amount * 100),
    reference: params.reference,
    callback_url: params.callbackUrl,
    currency: "NGN",
    metadata: params.metadata || {},
  };

  const result = await paystackFetch<{
    status: boolean;
    message: string;
    data: PaystackInitResult;
  }>("/transaction/initialize", {
    method: "POST",
    body: JSON.stringify(payload),
  });

  return result.data;
}

/** Server-side verification — never trust the frontend callback. */
export async function verifyTransaction(
  reference: string
): Promise<PaystackVerifyResult> {
  return paystackFetch<PaystackVerifyResult>(
    `/transaction/verify/${encodeURIComponent(reference)}`
  );
}

/** Validate the x-paystack-signature header against the raw webhook body. */
export function verifyWebhookSignature(
  rawBody: string,
  signature: string | null
): boolean {
  if (!signature) return false;
  const hash = crypto
    .createHmac("sha512", getSecretKey())
    .update(rawBody, "utf8")
    .digest("hex");
  try {
    return crypto.timingSafeEqual(
      Buffer.from(hash),
      Buffer.from(signature)
    );
  } catch {
    return false;
  }
}

export function generatePaystackReference(prefix = "CA"): string {
  const random = crypto.randomBytes(6).toString("hex").toUpperCase();
  return `${prefix}-${Date.now()}-${random}`;
}
