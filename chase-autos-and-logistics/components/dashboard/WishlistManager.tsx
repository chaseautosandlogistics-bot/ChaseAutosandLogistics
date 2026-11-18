"use client";

import Link from "next/link";
import { useState } from "react";
import { Heart, Trash2 } from "lucide-react";
import { ProductCard } from "@/components/ui/ProductCard";
import { EmptyState } from "@/components/ui/Pagination";
import { useToast } from "@/components/providers/ToastProvider";
import { apiFetch } from "@/lib/client";
import type { ProductCardData } from "@/types";

export function WishlistManager({
  initialItems,
}: {
  initialItems: ProductCardData[];
}) {
  const [items, setItems] = useState<ProductCardData[]>(initialItems);
  const [busyId, setBusyId] = useState<string | null>(null);
  const toast = useToast();

  async function remove(productId: string) {
    setBusyId(productId);
    try {
      await apiFetch(`/api/wishlist?productId=${encodeURIComponent(productId)}`, {
        method: "DELETE",
      });
      setItems((prev) => prev.filter((item) => item.id !== productId));
      toast.success("Removed from wishlist.");
    } catch (error) {
      toast.error((error as Error).message);
    } finally {
      setBusyId(null);
    }
  }

  if (items.length === 0) {
    return (
      <EmptyState
        title="Your wishlist is empty"
        message="Save vehicles and electronics you love to find them again quickly."
        icon={Heart}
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
    <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
      {items.map((product) => (
        <div key={`${product.productType}-${product.id}`} className="flex flex-col">
          <ProductCard product={product} />
          <button
            type="button"
            onClick={() => remove(product.id)}
            disabled={busyId === product.id}
            className="btn-outline mt-3 !py-2.5 text-xs"
          >
            <Trash2 className="h-3.5 w-3.5" /> Remove from wishlist
          </button>
        </div>
      ))}
    </div>
  );
}
