import { Suspense } from "react";
import Link from "next/link";
import { CatalogFilters } from "@/components/catalog/CatalogFilters";
import { ProductGrid } from "@/components/catalog/ProductGrid";
import { Breadcrumbs } from "@/components/catalog/Breadcrumbs";
import { JsonLd } from "@/components/seo/JsonLd";
import { buildMetadata, breadcrumbJsonLd } from "@/lib/seo";
import {
  getBrands,
  getCategories,
  listProducts,
  parseCatalogFilters,
} from "@/services/catalog";

export const metadata = buildMetadata({
  title: "Electronics for sale",
  description:
    "Shop premium electronics — laptops, smartphones, smartwatches, gaming consoles, accessories and smart home devices. Filter by category, brand and price.",
  path: "/electronics",
  keywords: [
    "buy electronics Nigeria",
    "laptops for sale Lagos",
    "smartphones Nigeria",
    "smart home devices",
    "gaming consoles Nigeria",
  ],
});

export default async function ElectronicsPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const sp = await searchParams;
  const qs = new URLSearchParams();
  for (const [key, value] of Object.entries(sp)) {
    if (typeof value === "string") qs.set(key, value);
  }

  const [result, categories, brands] = await Promise.all([
    listProducts(
      "electronics",
      parseCatalogFilters(`http://localhost/?${qs.toString()}`)
    ),
    getCategories("electronics"),
    getBrands("electronics"),
  ]);

  const buildHref = (page: number) => {
    const next = new URLSearchParams(qs.toString());
    next.set("page", String(page));
    return `/electronics?${next.toString()}`;
  };

  return (
    <div className="bg-brand-light/60">
      <JsonLd
        data={breadcrumbJsonLd([
          { name: "Home", url: "/" },
          { name: "Electronics", url: "/electronics" },
        ])}
      />
      <div className="container-page py-10 lg:py-14">
        <Breadcrumbs items={[{ label: "Electronics" }]} />

        <div className="mt-6 max-w-2xl">
          <h1 className="font-display text-3xl font-bold text-navy-900 sm:text-4xl">
            Electronics for sale
          </h1>
          <p className="mt-3 text-navy-500">
            Shop premium electronics — laptops, smartphones, wearables, gaming
            and smart home devices, all quality-assured and warrantied.
          </p>
        </div>

        <div className="mt-8">
          <Suspense fallback={<FiltersFallback />}>
            <CatalogFilters
              type="electronics"
              categories={categories.map((category) => ({
                name: category.name,
                slug: category.slug,
              }))}
              brands={brands}
            />
          </Suspense>
        </div>

        <div className="mt-10">
          <ProductGrid
            items={result.items}
            total={result.total}
            page={result.page}
            pages={result.pages}
            buildHref={buildHref}
            emptyTitle="No electronics match your filters"
            emptyMessage="Try adjusting or clearing your filters to see more products."
            emptyAction={
              <Link href="/electronics" className="btn-navy">
                Clear filters
              </Link>
            }
          />
        </div>
      </div>
    </div>
  );
}

function FiltersFallback() {
  return <div className="skeleton h-64 w-full rounded-2xl" />;
}
