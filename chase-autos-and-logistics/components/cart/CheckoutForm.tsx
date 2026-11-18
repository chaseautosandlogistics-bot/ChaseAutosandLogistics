"use client";

import Link from "next/link";
import { useState } from "react";
import { Lock, ShieldCheck, Zap } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Field, Input, Select, Textarea } from "@/components/ui/Form";
import { SafeImage } from "@/components/ui/SafeImage";
import { useToast } from "@/components/providers/ToastProvider";
import { apiFetch } from "@/lib/client";
import { formatNaira } from "@/lib/utils";
import type { AddressDTO, CartSummaryDTO } from "@/types";

interface CheckoutUser {
  fullName: string;
  email: string;
  phone: string;
}

interface CheckoutFormState {
  fullName: string;
  email: string;
  phone: string;
  street: string;
  city: string;
  state: string;
  country: string;
  postalCode: string;
  notes: string;
  paymentMethod: string;
}

const PAYMENT_METHODS = [
  { value: "paystack", label: "Paystack — Card, Bank Transfer, USSD" },
];

export function CheckoutForm({
  initialSummary,
  user,
  addresses,
}: {
  initialSummary: CartSummaryDTO;
  user: CheckoutUser;
  addresses: AddressDTO[];
}) {
  const defaultAddress =
    addresses.find((address) => address.isDefault) || addresses[0];

  const [form, setForm] = useState<CheckoutFormState>({
    fullName: user.fullName,
    email: user.email,
    phone: user.phone,
    street: defaultAddress?.street ?? "",
    city: defaultAddress?.city ?? "",
    state: defaultAddress?.state ?? "",
    country: defaultAddress?.country ?? "Nigeria",
    postalCode: defaultAddress?.postalCode ?? "",
    notes: "",
    paymentMethod: "paystack",
  });
  const [couponCode, setCouponCode] = useState(initialSummary.couponCode ?? "");
  const [submitting, setSubmitting] = useState(false);
  const toast = useToast();

  function update<K extends keyof CheckoutFormState>(
    key: K,
    value: CheckoutFormState[K]
  ) {
    setForm((prev) => ({ ...prev, [key]: value }));
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitting(true);
    try {
      const order = await apiFetch<{
        id: string;
        orderNumber: string;
        total: number;
      }>("/api/orders", {
        method: "POST",
        body: JSON.stringify({
          fullName: form.fullName,
          email: form.email,
          phone: form.phone,
          street: form.street,
          city: form.city,
          state: form.state,
          country: form.country,
          postalCode: form.postalCode || undefined,
          notes: form.notes || undefined,
          couponCode: couponCode.trim() || undefined,
          paymentMethod: form.paymentMethod,
        }),
      });

      const payment = await apiFetch<{ authorizationUrl: string }>(
        "/api/payments/initialize",
        {
          method: "POST",
          body: JSON.stringify({ purpose: "order", orderId: order.id }),
        }
      );

      if (!payment.authorizationUrl) {
        throw new Error("Unable to start payment. Please try again.");
      }
      window.location.href = payment.authorizationUrl;
    } catch (error) {
      toast.error((error as Error).message);
      setSubmitting(false);
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="grid gap-8 lg:grid-cols-[1.5fr_1fr] lg:items-start"
    >
      <div className="space-y-6">
        <section className="card p-6">
          <h2 className="font-display text-lg font-bold text-navy-900">
            Contact details
          </h2>
          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            <Field label="Full name" htmlFor="fullName">
              <Input
                id="fullName"
                value={form.fullName}
                onChange={(event) => update("fullName", event.target.value)}
                required
              />
            </Field>
            <Field label="Email address" htmlFor="email">
              <Input
                id="email"
                type="email"
                value={form.email}
                onChange={(event) => update("email", event.target.value)}
                required
              />
            </Field>
            <Field label="Phone number" htmlFor="phone" className="sm:col-span-2">
              <Input
                id="phone"
                value={form.phone}
                onChange={(event) => update("phone", event.target.value)}
                required
              />
            </Field>
          </div>
        </section>

        <section className="card p-6">
          <h2 className="font-display text-lg font-bold text-navy-900">
            Delivery address
          </h2>
          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            <Field
              label="Street address"
              htmlFor="street"
              className="sm:col-span-2"
            >
              <Input
                id="street"
                value={form.street}
                onChange={(event) => update("street", event.target.value)}
                required
              />
            </Field>
            <Field label="City" htmlFor="city">
              <Input
                id="city"
                value={form.city}
                onChange={(event) => update("city", event.target.value)}
                required
              />
            </Field>
            <Field label="State" htmlFor="state">
              <Input
                id="state"
                value={form.state}
                onChange={(event) => update("state", event.target.value)}
                required
              />
            </Field>
            <Field label="Country" htmlFor="country">
              <Input
                id="country"
                value={form.country}
                onChange={(event) => update("country", event.target.value)}
                required
              />
            </Field>
            <Field label="Postal code (optional)" htmlFor="postalCode">
              <Input
                id="postalCode"
                value={form.postalCode}
                onChange={(event) => update("postalCode", event.target.value)}
              />
            </Field>
            <Field
              label="Order notes (optional)"
              htmlFor="notes"
              className="sm:col-span-2"
            >
              <Textarea
                id="notes"
                value={form.notes}
                onChange={(event) => update("notes", event.target.value)}
                placeholder="Delivery instructions, landmarks, preferred timing..."
              />
            </Field>
          </div>
        </section>

        <section className="card p-6">
          <h2 className="font-display text-lg font-bold text-navy-900">
            Payment
          </h2>
          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            <Field label="Payment method" htmlFor="paymentMethod">
              <Select
                id="paymentMethod"
                value={form.paymentMethod}
                onChange={(event) => update("paymentMethod", event.target.value)}
              >
                {PAYMENT_METHODS.map((method) => (
                  <option key={method.value} value={method.value}>
                    {method.label}
                  </option>
                ))}
              </Select>
            </Field>
            <Field label="Coupon code (optional)" htmlFor="couponCode">
              <Input
                id="couponCode"
                value={couponCode}
                onChange={(event) => setCouponCode(event.target.value)}
                placeholder="e.g. SAVE10"
              />
            </Field>
          </div>
          <p className="mt-4 flex items-center gap-2 text-xs text-navy-400">
            <ShieldCheck className="h-4 w-4 text-emerald-600" />
            Payments are processed securely by Paystack. We never store your card
            details.
          </p>
        </section>
      </div>

      <div className="lg:sticky lg:top-24">
        <div className="card p-6">
          <h2 className="font-display text-lg font-bold text-navy-900">
            Order summary
          </h2>

          <ul className="mt-5 space-y-4">
            {initialSummary.items.map((item) => (
              <li key={item.id} className="flex gap-3">
                <div className="h-14 w-14 shrink-0 overflow-hidden rounded-lg bg-navy-50">
                  <SafeImage
                    src={item.image}
                    alt={item.name}
                    className="h-full w-full"
                  />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="line-clamp-2 text-sm font-medium text-navy-900">
                    {item.name}
                  </p>
                  <p className="mt-0.5 text-xs text-navy-400">
                    Qty {item.quantity}
                    {item.preorder && (
                      <span className="ml-2 inline-flex items-center gap-1 text-amber-600">
                        <Zap className="h-3 w-3" /> Preorder
                      </span>
                    )}
                  </p>
                </div>
                <span className="text-sm font-semibold text-navy-900">
                  {formatNaira(item.total)}
                </span>
              </li>
            ))}
          </ul>

          <dl className="mt-5 space-y-3 border-t border-navy-100 pt-5 text-sm">
            <div className="flex justify-between text-navy-600">
              <dt>Subtotal</dt>
              <dd className="font-medium text-navy-900">
                {formatNaira(initialSummary.subtotal)}
              </dd>
            </div>
            {initialSummary.discount > 0 && (
              <div className="flex justify-between text-emerald-600">
                <dt>Discount</dt>
                <dd className="font-medium">
                  -{formatNaira(initialSummary.discount)}
                </dd>
              </div>
            )}
            <div className="flex justify-between text-navy-600">
              <dt>Delivery</dt>
              <dd className="font-medium text-navy-900">
                {initialSummary.deliveryFee > 0
                  ? formatNaira(initialSummary.deliveryFee)
                  : "Free"}
              </dd>
            </div>
            <div className="flex justify-between border-t border-navy-100 pt-3 text-base">
              <dt className="font-semibold text-navy-900">Total</dt>
              <dd className="font-bold text-navy-900">
                {formatNaira(initialSummary.total)}
              </dd>
            </div>
          </dl>

          <Button
            type="submit"
            loading={submitting}
            size="lg"
            className="mt-6 w-full"
          >
            <Lock className="h-4 w-4" />
            Pay {formatNaira(initialSummary.total)}
          </Button>

          <Link
            href="/dashboard/cart"
            className="mt-3 block text-center text-sm font-medium text-navy-500 transition hover:text-navy-900"
          >
            Back to cart
          </Link>
        </div>
      </div>
    </form>
  );
}
