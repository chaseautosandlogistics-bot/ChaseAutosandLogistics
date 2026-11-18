import { ProductCard } from "@/components/ui/ProductCard";
import { EmptyState, Pagination } from "@/components/ui/Pagination";
import type { ProductCardData } from "@/types";

export function ProductGrid({
  items,
  total,
  page,
  pages,
  buildHref,
  emptyTitle = "No products found",
  emptyMessage,
  emptyAction,
}: {
  items: ProductCardData[];
  total: number;
  page: number;
  pages: number;
  buildHref: (page: number) => string;
  emptyTitle?: string;
  emptyMessage?: string;
  emptyAction?: React.ReactNode;
}) {
  if (items.length === 0) {
    return (
      <EmptyState
        title={emptyTitle}
        message={emptyMessage}
        action={emptyAction}
      />
    );
  }

  return (
    <div>
      <p className="mb-5 text-sm text-navy-500">
        Showing{" "}
        <span className="font-semibold text-navy-900">{items.length}</span> of{" "}
        <span className="font-semibold text-navy-900">{total}</span> results
      </p>

      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {items.map((product) => (
          <ProductCard
            key={`${product.productType}-${product.id}`}
            product={product}
          />
        ))}
      </div>

      <Pagination page={page} pages={pages} buildHref={buildHref} />
    </div>
  );
}
