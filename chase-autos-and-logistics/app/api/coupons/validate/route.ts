import { fail, handleApiError, ok } from "@/lib/api";
import { requireUser } from "@/lib/auth";
import { buildCartSummary } from "@/services/cart";

export async function POST(request: Request) {
  try {
    const user = await requireUser();
    const { code } = (await request.json()) as { code?: string };
    if (!code) return fail("Enter a coupon code.", 400);

    const summary = await buildCartSummary(user._id.toString(), code);
    if (!summary.couponCode) {
      return fail("This coupon code is not valid for your cart.", 400);
    }

    return ok({
      code: summary.couponCode,
      discount: summary.discount,
      total: summary.total,
    });
  } catch (error) {
    return handleApiError(error);
  }
}
