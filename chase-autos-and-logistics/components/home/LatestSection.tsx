import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { ProductCard } from "@/components/ui/ProductCard";
import type { ProductCardData } from "@/types";

export function LatestSection({
  title,
  subtitle,
  products,
  viewAllHref,
}: {
  title: string;
  subtitle: string;
  products: ProductCardData[];
  viewAllHref: string;
}) {
  if (products.length === 0) return null;

  return (
    <section className="container-page py-14">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2 className="font-display text-2xl font-bold text-navy-900 sm:text-3xl">
            {title}
          </h2>
          <p className="mt-2 text-navy-500">{subtitle}</p>
        </div>
        <Link
          href={viewAllHref}
          className="btn-ghost text-brand-red hover:bg-brand-red/5"
        >
          View all <ArrowRight className="h-4 w-4" />
        </Link>
      </div>

      <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {products.map((product) => (
          <ProductCard
            key={`${product.productType}-${product.id}`}
            product={product}
          />
        ))}
      </div>
    </section>
  );
}
