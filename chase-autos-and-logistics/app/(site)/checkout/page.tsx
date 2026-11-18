import { redirect } from "next/navigation";
import { requireUser } from "@/lib/auth";
import { buildCartSummary } from "@/services/cart";
import { CheckoutForm } from "@/components/cart/CheckoutForm";
import type { AddressDTO } from "@/types";

export default async function CheckoutPage() {
  const user = await requireUser();
  const summary = await buildCartSummary(user._id.toString());

  if (summary.items.length === 0) {
    redirect("/dashboard/cart");
  }

  const addresses: AddressDTO[] = (user.addresses ?? []).map((address) => ({
    _id: address._id?.toString(),
    label: address.label,
    street: address.street,
    city: address.city,
    state: address.state,
    country: address.country,
    postalCode: address.postalCode,
    isDefault: address.isDefault,
  }));

  return (
    <div className="bg-brand-light/60">
      <div className="container-page py-10 lg:py-14">
        <div className="max-w-2xl">
          <h1 className="font-display text-3xl font-bold text-navy-900 sm:text-4xl">
            Checkout
          </h1>
          <p className="mt-3 text-navy-500">
            Complete your details and pay securely to confirm your order.
          </p>
        </div>

        <div className="mt-10">
          <CheckoutForm
            initialSummary={summary}
            user={{
              fullName: user.fullName,
              email: user.email,
              phone: user.phone,
            }}
            addresses={addresses}
          />
        </div>
      </div>
    </div>
  );
}
