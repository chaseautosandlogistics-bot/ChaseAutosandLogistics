"use client";

import Link from "next/link";
import { useState } from "react";
import { Minus, Plus, Tag, Trash2, X, Zap } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/Pagination";
import { SafeImage } from "@/components/ui/SafeImage";
import { useToast } from "@/components/providers/ToastProvider";
import { apiFetch } from "@/lib/client";
import { cn, formatNaira } from "@/lib/utils";
import type { CartLineDTO, CartSummaryDTO } from "@/types";

const EMPTY_SUMMARY: CartSummaryDTO = {
  items: [],
  subtotal: 0,
  deliveryFee: 0,
  discount: 0,
  total: 0,
  count: 0,
};

function itemHref(item: CartLineDTO) {
  return item.productType === "car"
    ? `/cars/${item.slug}`
    : `/electronics/${item.slug}`;
}

export function CartManager({
  initialSummary,
}: {
  initialSummary: CartSummaryDTO;
}) {
  const [summary, setSummary] = useState<CartSummaryDTO>(initialSummary);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [clearing, setClearing] = useState(false);
  const [coupon, setCoupon] = useState(initialSummary.couponCode ?? "");
  const [applyingCoupon, setApplyingCoupon] = useState(false);
  const toast = useToast();

  const isEmpty = summary.items.length === 0;
  const onlyPreorders =
    summary.items.length > 0 && summary.items.every((item) => item.preorder);

  /** Re-apply an active coupon after a mutation so totals stay accurate. */
  async function refreshWithCoupon(
    next: CartSummaryDTO,
    code: string | undefined
  ) {
    if (!code) {
      setSummary(next);
      return;
    }
    try {
      const result = await apiFetch<{ code: string; discount: number; total: number }>(
        "/api/coupons/validate",
        { method: "POST", body: JSON.stringify({ code }) }
      );
      setSummary({
        ...next,
        couponCode: result.code,
        discount: result.discount,
        total: result.total,
      });
    } catch {
      setSummary({
        ...next,
        couponCode: undefined,
        discount: 0,
        total: next.subtotal + next.deliveryFee,
      });
      setCoupon("");
      toast.info("Your coupon is no longer valid for this cart.");
    }
  }

  async function updateQuantity(itemId: string, quantity: number) {
    if (quantity < 1) return;
    setBusyId(itemId);
    try {
      const next = await apiFetch<CartSummaryDTO>(`/api/cart/${itemId}`, {
        method: "PATCH",
        body: JSON.stringify({ quantity }),
      });
      await refreshWithCoupon(next, summary.couponCode);
    } catch (error) {
      toast.error((error as Error).message);
    } finally {
      setBusyId(null);
    }
  }

  async function removeItem(itemId: string) {
    setBusyId(itemId);
    try {
      const next = await apiFetch<CartSummaryDTO>(`/api/cart/${itemId}`, {
        method: "DELETE",
      });
      await refreshWithCoupon(next, summary.couponCode);
      toast.success("Item removed from cart.");
    } catch (error) {
      toast.error((error as Error).message);
    } finally {
      setBusyId(null);
    }
  }

  async function clearCart() {
    setClearing(true);
    try {
      await apiFetch("/api/cart", { method: "DELETE" });
      setSummary(EMPTY_SUMMARY);
      setCoupon("");
      toast.success("Cart cleared.");
    } catch (error) {
      toast.error((error as Error).message);
    } finally {
      setClearing(false);
    }
  }

  async function applyCoupon() {
    const code = coupon.trim();
    if (!code) return;
    setApplyingCoupon(true);
    try {
      const result = await apiFetch<{ code: string; discount: number; total: number }>(
        "/api/coupons/validate",
        { method: "POST", body: JSON.stringify({ code }) }
      );
      setSummary((prev) => ({
        ...prev,
        couponCode: result.code,
        discount: result.discount,
        total: result.total,
      }));
      setCoupon(result.code);
      toast.success(`Coupon ${result.code} applied.`);
    } catch (error) {
      toast.error((error as Error).message);
    } finally {
      setApplyingCoupon(false);
    }
  }

  function removeCoupon() {
    setSummary((prev) => ({
      ...prev,
      couponCode: undefined,
      discount: 0,
      total: prev.subtotal + prev.deliveryFee,
    }));
    setCoupon("");
  }

  if (isEmpty) {
    return (
      <EmptyState
        title="Your cart is empty"
        message="Browse our vehicles and electronics to start building your order."
        action={
          <div className="flex flex-wrap justify-center gap-3">
            <Link href="/cars" className="btn-navy">
              Browse cars
            </Link>
            <Link href="/electronics" className="btn-outline">
              Browse electronics
            </Link>
          </div>
        }
      />
    );
  }

  return (
    <div className="grid gap-8 lg:grid-cols-[1.6fr_1fr] lg:items-start">
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <p className="text-sm text-navy-500">
            <span className="font-semibold text-navy-900">{summary.count}</span>{" "}
            item{summary.count === 1 ? "" : "s"} in your cart
          </p>
          <Button
            variant="ghost"
            size="sm"
            onClick={clearCart}
            loading={clearing}
          >
            <Trash2 className="h-3.5 w-3.5" /> Clear cart
          </Button>
        </div>

        {summary.items.map((item) => (
          <div key={item.id} className="card p-4">
            <div className="flex gap-4">
              <Link
                href={itemHref(item)}
                className="relative h-24 w-24 shrink-0 overflow-hidden rounded-xl bg-navy-50"
              >
                <SafeImage
                  src={item.image}
                  alt={item.name}
                  className="h-full w-full"
                />
              </Link>

              <div className="flex min-w-0 flex-1 flex-col">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <Link
                      href={itemHref(item)}
                      className="line-clamp-2 font-semibold text-navy-900 transition hover:text-brand-red"
                    >
                      {item.name}
                    </Link>
                    <p className="mt-1 text-xs uppercase tracking-wide text-navy-400">
                      {item.productType === "car" ? "Vehicle" : "Electronics"}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => removeItem(item.id)}
                    disabled={busyId === item.id}
                    className="rounded-lg p-1.5 text-navy-400 transition hover:bg-red-50 hover:text-brand-red disabled:opacity-50"
                    aria-label="Remove item"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>

                {item.preorder && (
                  <p className="mt-2 inline-flex items-center gap-1.5 rounded-lg bg-amber-50 px-2.5 py-1.5 text-xs font-medium text-amber-700">
                    <Zap className="h-3.5 w-3.5" />
                    Preorder item — handled as a preorder, excluded from direct
                    checkout.
                  </p>
                )}

                <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => updateQuantity(item.id, item.quantity - 1)}
                      disabled={busyId === item.id || item.quantity <= 1}
                      className="flex h-8 w-8 items-center justify-center rounded-lg border border-navy-200 text-navy-700 transition hover:border-navy-900 disabled:opacity-40"
                      aria-label="Decrease quantity"
                    >
                      <Minus className="h-3.5 w-3.5" />
                    </button>
                    <span className="w-10 text-center text-sm font-semibold text-navy-900">
                      {item.quantity}
                    </span>
                    <button
                      type="button"
                      onClick={() => updateQuantity(item.id, item.quantity + 1)}
                      disabled={busyId === item.id || item.quantity >= 20}
                      className="flex h-8 w-8 items-center justify-center rounded-lg border border-navy-200 text-navy-700 transition hover:border-navy-900 disabled:opacity-40"
                      aria-label="Increase quantity"
                    >
                      <Plus className="h-3.5 w-3.5" />
                    </button>
                  </div>

                  <div className="text-right">
                    <p className="text-sm font-bold text-navy-900">
                      {formatNaira(item.total)}
                    </p>
                    <p className="text-xs text-navy-400">
                      {formatNaira(item.price)} each
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="lg:sticky lg:top-24">
        <div className="card p-6">
          <h2 className="font-display text-lg font-bold text-navy-900">
            Order summary
          </h2>

          <div className="mt-5">
            {summary.couponCode ? (
              <div className="flex items-center justify-between rounded-xl bg-emerald-50 px-3.5 py-2.5">
                <span className="flex items-center gap-2 text-sm font-semibold text-emerald-700">
                  <Tag className="h-4 w-4" /> {summary.couponCode}
                </span>
                <button
                  type="button"
                  onClick={removeCoupon}
                  className="text-xs font-medium text-emerald-700 underline underline-offset-2"
                >
                  Remove
                </button>
              </div>
            ) : (
              <div className="flex gap-2">
                <input
                  value={coupon}
                  onChange={(event) => setCoupon(event.target.value)}
                  placeholder="Coupon code"
                  className="input !py-2.5"
                />
                <Button
                  variant="outline"
                  size="sm"
                  onClick={applyCoupon}
                  loading={applyingCoupon}
                  className="shrink-0"
                >
                  Apply
                </Button>
              </div>
            )}
          </div>

          <dl className="mt-5 space-y-3 border-t border-navy-100 pt-5 text-sm">
            <div className="flex justify-between text-navy-600">
              <dt>Subtotal</dt>
              <dd className="font-medium text-navy-900">
                {formatNaira(summary.subtotal)}
              </dd>
            </div>
            {summary.discount > 0 && (
              <div className="flex justify-between text-emerald-600">
                <dt>Discount</dt>
                <dd className="font-medium">-{formatNaira(summary.discount)}</dd>
              </div>
            )}
            <div className="flex justify-between text-navy-600">
              <dt>Delivery</dt>
              <dd className="font-medium text-navy-900">
                {summary.deliveryFee > 0
                  ? formatNaira(summary.deliveryFee)
                  : "Free"}
              </dd>
            </div>
            <div className="flex justify-between border-t border-navy-100 pt-3 text-base">
              <dt className="font-semibold text-navy-900">Total</dt>
              <dd className="font-bold text-navy-900">
                {formatNaira(summary.total)}
              </dd>
            </div>
          </dl>

          <Link
            href="/checkout"
            className={cn(
              "btn-primary mt-6 w-full",
              onlyPreorders && "pointer-events-none opacity-60"
            )}
            aria-disabled={onlyPreorders}
          >
            Proceed to Checkout
          </Link>

          {onlyPreorders && (
            <p className="mt-3 text-xs leading-relaxed text-navy-400">
              Your cart contains only preorder items. Add an available product to
              checkout, or manage your preorders from the Preorders page.
            </p>
          )}

          <Link
            href="/cars"
            className="mt-3 block text-center text-sm font-medium text-brand-red transition hover:text-brand-redDark"
          >
            Continue shopping
          </Link>
        </div>
      </div>
    </div>
  );
}
