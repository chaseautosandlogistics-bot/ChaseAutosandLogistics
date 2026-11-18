import { Resend } from "resend";
import { SITE } from "@/lib/constants";

const apiKey = process.env.EMAIL_SERVICE_API_KEY;
const fromAddress =
  process.env.EMAIL_FROM || `${SITE.name} <onboarding@resend.dev>`;

let resend: Resend | null = null;
if (apiKey) {
  resend = new Resend(apiKey);
}

export function isEmailConfigured(): boolean {
  return Boolean(apiKey && resend);
}

interface MailArgs {
  to: string;
  subject: string;
  html: string;
}

/**
 * Sends transactional email. When no provider key is configured the message is
 * logged to the server console so development flows remain complete.
 */
export async function sendEmail({ to, subject, html }: MailArgs): Promise<void> {
  if (!resend) {
    console.info(`[EMAIL:dev] to=${to} subject="${subject}"`);
    return;
  }

  try {
    await resend.emails.send({ from: fromAddress, to, subject, html });
  } catch (error) {
    console.error("[EMAIL_ERROR]", error);
  }
}

function layout(title: string, body: string) {
  return `<!doctype html><html><body style="margin:0;background:#F4F6FA;font-family:Inter,Arial,sans-serif;color:#071B3A">
  <div style="max-width:600px;margin:0 auto;padding:24px">
    <div style="background:#071B3A;color:#fff;border-radius:16px 16px 0 0;padding:24px">
      <h1 style="margin:0;font-size:20px">${SITE.name}</h1>
      <p style="margin:4px 0 0;color:#9DAECB;font-size:13px">${SITE.slogan}</p>
    </div>
    <div style="background:#fff;border-radius:0 0 16px 16px;padding:28px">
      <h2 style="margin:0 0 12px;font-size:18px">${title}</h2>
      ${body}
      <p style="margin-top:28px;font-size:12px;color:#6C82AB">Need help? Contact ${SITE.email}</p>
    </div>
  </div>
  </body></html>`;
}

export function verificationEmail(name: string, token: string) {
  const url = `${process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000"}/verify-email?token=${token}`;
  return layout(
    "Verify your email address",
    `<p>Hello ${name},</p>
     <p>Thanks for creating a Chase Autos and Logistics account. Please confirm your email address to activate your account.</p>
     <p><a href="${url}" style="background:#ED101B;color:#fff;padding:12px 20px;border-radius:10px;text-decoration:none;display:inline-block">Verify Email</a></p>
     <p style="font-size:12px;color:#6C82AB">Or paste this link in your browser: ${url}</p>`
  );
}

export function resetPasswordEmail(name: string, token: string) {
  const url = `${process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000"}/reset-password?token=${token}`;
  return layout(
    "Reset your password",
    `<p>Hello ${name},</p>
     <p>We received a request to reset your password. This link expires in 1 hour.</p>
     <p><a href="${url}" style="background:#071B3A;color:#fff;padding:12px 20px;border-radius:10px;text-decoration:none;display:inline-block">Reset Password</a></p>
     <p style="font-size:12px;color:#6C82AB">If you did not request this, you can safely ignore this email.</p>`
  );
}

export function orderConfirmationEmail(params: {
  name: string;
  orderNumber: string;
  total: string;
  status: string;
}) {
  return layout(
    "Order received",
    `<p>Hello ${params.name},</p>
     <p>We have received your order <strong>${params.orderNumber}</strong>.</p>
     <ul>
       <li>Total: <strong>${params.total}</strong></li>
       <li>Status: <strong>${params.status}</strong></li>
     </ul>
     <p>You can track your order from your dashboard.</p>`
  );
}

export function preorderConfirmationEmail(params: {
  name: string;
  reference: string;
  productName: string;
  deposit: string;
  balance: string;
}) {
  return layout(
    "Preorder received",
    `<p>Hello ${params.name},</p>
     <p>Your preorder <strong>${params.reference}</strong> for <strong>${params.productName}</strong> has been received.</p>
     <ul>
       <li>Deposit: <strong>${params.deposit}</strong></li>
       <li>Outstanding balance: <strong>${params.balance}</strong></li>
     </ul>
     <p>We will notify you as soon as your item arrives.</p>`
  );
}
