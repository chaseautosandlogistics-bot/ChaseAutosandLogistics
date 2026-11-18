import Link from "next/link";
import { ArrowRight, Sparkles } from "lucide-react";
import { ProductCard } from "@/components/ui/ProductCard";
import type { ProductCardData } from "@/types";

export function FeaturedSection({
  products,
}: {
  products: ProductCardData[];
}) {
  if (products.length === 0) return null;

  return (
    <section className="bg-brand-light py-16 lg:py-20">
      <div className="container-page">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <span className="badge bg-navy-100 text-navy-700">
              <Sparkles className="h-3.5 w-3.5 text-brand-red" /> Handpicked
            </span>
            <h2 className="mt-3 font-display text-3xl font-bold text-navy-900 sm:text-4xl">
              Featured this week
            </h2>
            <p className="mt-2 text-navy-500">
              Top-rated vehicles and electronics our customers love.
            </p>
          </div>
          <Link href="/cars" className="btn-outline">
            View all <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {products.map((product) => (
            <ProductCard
              key={`${product.productType}-${product.id}`}
              product={product}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
