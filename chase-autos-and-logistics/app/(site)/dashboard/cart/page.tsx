import Link from "next/link";
import { requireUser } from "@/lib/auth";
import { buildCartSummary } from "@/services/cart";
import { CartManager } from "@/components/cart/CartManager";

export default async function CartPage() {
  const user = await requireUser();
  const summary = await buildCartSummary(user._id.toString());

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-display text-xl font-bold text-navy-900">
            Shopping cart
          </h2>
          <p className="mt-1 text-sm text-navy-500">
            Review your items before proceeding to checkout.
          </p>
        </div>
        <Link href="/cars" className="btn-outline !py-2.5">
          Continue shopping
        </Link>
      </div>

      <CartManager initialSummary={summary} />
    </div>
  );
}
