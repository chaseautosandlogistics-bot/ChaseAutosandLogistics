"use client";

import { useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { Heart, Minus, Plus, ShoppingCart, Truck } from "lucide-react";
import { PreorderButton } from "@/components/product/PreorderButton";
import { useToast } from "@/components/providers/ToastProvider";
import { apiFetch } from "@/lib/client";
import { formatNaira } from "@/lib/utils";
import type { ProductType } from "@/lib/constants";

export interface PurchaseProduct {
  id: string;
  productType: ProductType;
  name: string;
  price: number;
  discountedPrice?: number;
  availability: "available" | "preorder" | "out_of_stock";
  preorderEnabled: boolean;
  preorderDepositPercent: number;
  stockQuantity: number;
  estimatedDelivery?: string;
}

export function PurchasePanel({
  product,
  slug,
}: {
  product: PurchaseProduct;
  slug: string;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const toast = useToast();
  const [quantity, setQuantity] = useState(1);
  const [busy, setBusy] = useState<"cart" | "wish" | null>(null);

  const effectivePrice = product.discountedPrice || product.price;

  const isOutOfStock = product.availability === "out_of_stock";
  const isPreorder = product.availability === "preorder";
  const maxQuantity = isOutOfStock
    ? 1
    : Math.max(1, Math.min(10, product.stockQuantity || 10));

  const productPath =
    product.productType === "car"
      ? `/cars/${slug}`
      : `/electronics/${slug}`;

  function redirectToLogin() {
    router.push(`/login?redirect=${encodeURIComponent(productPath)}`);
  }

  async function addToCart() {
    setBusy("cart");
    try {
      await apiFetch("/api/cart", {
        method: "POST",
        body: JSON.stringify({
          productType: product.productType,
          productId: product.id,
          quantity,
        }),
      });
      toast.success(`${product.name} added to cart.`);
      router.refresh();
    } catch (error) {
      const message = (error as Error).message;
      if (message.toLowerCase().includes("authentication")) {
        redirectToLogin();
        return;
      }
      toast.error(message);
    } finally {
      setBusy(null);
    }
  }

  async function addToWishlist() {
    setBusy("wish");
    try {
      await apiFetch("/api/wishlist", {
        method: "POST",
        body: JSON.stringify({
          productType: product.productType,
          productId: product.id,
        }),
      });
      toast.success(`${product.name} added to wishlist.`);
    } catch (error) {
      const message = (error as Error).message;
      if (message.toLowerCase().includes("authentication")) {
        redirectToLogin();
        return;
      }
      toast.error(message);
    } finally {
      setBusy(null);
    }
  }

  return (
    <div className="card p-5 lg:p-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <span className="text-sm font-medium text-navy-500">Quantity</span>
        <div className="flex items-center gap-1 rounded-xl border border-navy-200 p-1">
          <button
            type="button"
            onClick={() => setQuantity((q) => Math.max(1, q - 1))}
            disabled={isOutOfStock || quantity <= 1}
            className="flex h-9 w-9 items-center justify-center rounded-lg text-navy-700 transition hover:bg-navy-50 disabled:opacity-40"
            aria-label="Decrease quantity"
          >
            <Minus className="h-4 w-4" />
          </button>
          <span className="w-10 text-center text-sm font-semibold text-navy-900">
            {quantity}
          </span>
          <button
            type="button"
            onClick={() => setQuantity((q) => Math.min(maxQuantity, q + 1))}
            disabled={isOutOfStock || quantity >= maxQuantity}
            className="flex h-9 w-9 items-center justify-center rounded-lg text-navy-700 transition hover:bg-navy-50 disabled:opacity-40"
            aria-label="Increase quantity"
          >
            <Plus className="h-4 w-4" />
          </button>
        </div>
      </div>

      <div className="mt-5 space-y-3">
        {!isOutOfStock && !isPreorder && (
          <button
            type="button"
            onClick={addToCart}
            disabled={busy === "cart"}
            className="btn-primary w-full"
          >
            {busy === "cart" ? (
              <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/60 border-t-transparent" />
            ) : (
              <ShoppingCart className="h-4 w-4" />
            )}
            Add to cart · {formatNaira(effectivePrice * quantity)}
          </button>
        )}

        {isPreorder && product.preorderEnabled && (
          <PreorderButton
            productType={product.productType}
            productId={product.id}
            productName={product.name}
            effectivePrice={effectivePrice}
            depositPercent={product.preorderDepositPercent}
            className="btn-primary w-full"
          />
        )}

        {isOutOfStock && product.preorderEnabled && (
          <PreorderButton
            productType={product.productType}
            productId={product.id}
            productName={product.name}
            effectivePrice={effectivePrice}
            depositPercent={product.preorderDepositPercent}
            className="btn-navy w-full"
          />
        )}

        {isOutOfStock && !product.preorderEnabled && (
          <button type="button" disabled className="btn-outline w-full">
            Out of stock
          </button>
        )}

        <button
          type="button"
          onClick={addToWishlist}
          disabled={busy === "wish"}
          className="btn-outline w-full"
        >
          {busy === "wish" ? (
            <span className="h-4 w-4 animate-spin rounded-full border-2 border-navy-300 border-t-transparent" />
          ) : (
            <Heart className="h-4 w-4" />
          )}
          Add to wishlist
        </button>
      </div>

      {isPreorder && product.preorderEnabled && (
        <p className="mt-4 rounded-xl bg-navy-50 px-4 py-3 text-xs text-navy-500">
          Reserve with a{" "}
          <span className="font-semibold text-navy-900">
            {product.preorderDepositPercent || 30}%
          </span>{" "}
          deposit of about{" "}
          <span className="font-semibold text-navy-900">
            {formatNaira(
              Math.round(
                (effectivePrice *
                  quantity *
                  (product.preorderDepositPercent || 30)) /
                  100
              )
            )}
          </span>
          .
        </p>
      )}

      {(product.estimatedDelivery || !isOutOfStock) && (
        <div className="mt-4 flex items-center gap-2 text-xs text-navy-500">
          <Truck className="h-4 w-4 text-brand-red" />
          {isPreorder
            ? `Estimated delivery: ${product.estimatedDelivery || "contact us"}`
            : "Nationwide delivery available with tracking."}
        </div>
      )}
    </div>
  );
}
