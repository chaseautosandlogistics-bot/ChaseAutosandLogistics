"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Heart, ShoppingCart, Zap } from "lucide-react";
import { SafeImage } from "@/components/ui/SafeImage";
import { Rating } from "@/components/ui/Feedback";
import { StatusBadge } from "@/components/ui/Badge";
import { useToast } from "@/components/providers/ToastProvider";
import { apiFetch } from "@/lib/client";
import { cn, formatNaira, calculateDiscountPercent } from "@/lib/utils";
import type { ProductCardData } from "@/types";

export function ProductCard({
  product,
  className,
}: {
  product: ProductCardData;
  className?: string;
}) {
  const router = useRouter();
  const toast = useToast();
  const [busy, setBusy] = useState<"cart" | "wish" | null>(null);

  const isPreorder = product.availability !== "available";
  const discount = calculateDiscountPercent(
    product.price,
    product.discountedPrice
  );
  const displayPrice = product.discountedPrice || product.price;

  async function addToCart() {
    setBusy("cart");
    try {
      await apiFetch("/api/cart", {
        method: "POST",
        body: JSON.stringify({
          productType: product.productType,
          productId: product.id,
          quantity: 1,
        }),
      });
      toast.success(`${product.name} added to cart.`);
      router.refresh();
    } catch (error) {
      const message = (error as Error).message;
      if (message.toLowerCase().includes("authentication")) {
        router.push(`/login?redirect=${encodeURIComponent(product.href)}`);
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
        router.push(`/login?redirect=${encodeURIComponent(product.href)}`);
        return;
      }
      toast.error(message);
    } finally {
      setBusy(null);
    }
  }

  return (
    <article
      className={cn(
        "group relative flex flex-col overflow-hidden rounded-2xl border border-navy-100 bg-white shadow-soft transition-all duration-300 hover:-translate-y-1 hover:shadow-card",
        className
      )}
    >
      <Link href={product.href} className="relative block aspect-[4/3] overflow-hidden bg-navy-50">
        <SafeImage
          src={product.image}
          alt={product.name}
          className="h-full w-full transition-transform duration-500 group-hover:scale-105"
        />
        <div className="absolute left-3 top-3 flex flex-col gap-2">
          <StatusBadge status={product.availability} />
          {discount > 0 && (
            <span className="badge bg-brand-red text-white">-{discount}%</span>
          )}
        </div>
      </Link>

      <button
        onClick={addToWishlist}
        disabled={busy === "wish"}
        aria-label="Add to wishlist"
        className="absolute right-3 top-3 flex h-9 w-9 items-center justify-center rounded-full bg-white/90 text-navy-700 shadow-soft backdrop-blur transition hover:bg-brand-red hover:text-white"
      >
        <Heart className="h-4 w-4" />
      </button>

      <div className="flex flex-1 flex-col p-5">
        <p className="text-xs font-semibold uppercase tracking-wide text-navy-400">
          {product.brand}
        </p>
        <Link href={product.href}>
          <h3 className="mt-1 line-clamp-2 text-base font-semibold text-navy-900 transition group-hover:text-brand-red">
            {product.name}
          </h3>
        </Link>

        {product.meta && product.meta.length > 0 && (
          <div className="mt-2 flex flex-wrap gap-1.5">
            {product.meta.slice(0, 3).map((item) => (
              <span
                key={item}
                className="rounded-md bg-navy-50 px-2 py-1 text-[11px] font-medium text-navy-600"
              >
                {item}
              </span>
            ))}
          </div>
        )}

        <div className="mt-3">
          <Rating value={product.rating} count={product.reviewCount} />
        </div>

        <div className="mt-4 flex items-end justify-between">
          <div>
            <p className="text-lg font-bold text-navy-900">
              {formatNaira(displayPrice)}
            </p>
            {discount > 0 && (
              <p className="text-xs text-navy-400 line-through">
                {formatNaira(product.price)}
              </p>
            )}
          </div>
        </div>

        <div className="mt-4 flex gap-2">
          <Link
            href={product.href}
            className="btn-outline flex-1 !px-3 !py-2.5 text-xs"
          >
            View Details
          </Link>
          <button
            onClick={addToCart}
            disabled={busy === "cart" || product.availability === "out_of_stock"}
            className={cn(
              "flex flex-1 items-center justify-center gap-1.5 !px-3 !py-2.5 text-xs font-semibold text-white transition disabled:cursor-not-allowed disabled:opacity-60",
              isPreorder
                ? "rounded-xl bg-navy hover:bg-navy-800"
                : "rounded-xl bg-brand-red hover:bg-brand-redDark"
            )}
          >
            {busy === "cart" ? (
              <span className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-white/60 border-t-transparent" />
            ) : isPreorder ? (
              <Zap className="h-3.5 w-3.5" />
            ) : (
              <ShoppingCart className="h-3.5 w-3.5" />
            )}
            {isPreorder ? "Preorder" : "Buy Now"}
          </button>
        </div>
      </div>
    </article>
  );
}
