import { Suspense } from "react";
import { JsonLd } from "@/components/seo/JsonLd";
import { buildMetadata, breadcrumbJsonLd } from "@/lib/seo";
import Link from "next/link";
import { CatalogFilters } from "@/components/catalog/CatalogFilters";
import { ProductGrid } from "@/components/catalog/ProductGrid";
import { Breadcrumbs } from "@/components/catalog/Breadcrumbs";
import {
  getBrands,
  getCategories,
  listProducts,
  parseCatalogFilters,
} from "@/services/catalog";

export const metadata = buildMetadata({
  title: "Cars for sale",
  description:
    "Browse verified imported vehicles, smart cars, electric vehicles, luxury automobiles, SUVs and sedans. Filter by category, brand, condition and price.",
  path: "/cars",
  keywords: [
    "cars for sale in Nigeria",
    "imported cars",
    "electric cars",
    "luxury cars Lagos",
    "SUVs for sale",
    "sedans",
    "Chase Autos and Logistics",
  ],
});

export default async function CarsPage({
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
    listProducts("car", parseCatalogFilters(`http://localhost/?${qs.toString()}`)),
    getCategories("car"),
    getBrands("car"),
  ]);

  const buildHref = (page: number) => {
    const next = new URLSearchParams(qs.toString());
    next.set("page", String(page));
    return `/cars?${next.toString()}`;
  };

  return (
    <div className="bg-brand-light/60">
      <JsonLd
        data={breadcrumbJsonLd([
          { name: "Home", url: "/" },
          { name: "Cars", url: "/cars" },
        ])}
      />
      <div className="container-page py-10 lg:py-14">
        <Breadcrumbs items={[{ label: "Cars" }]} />

        <div className="mt-6 max-w-2xl">
          <h1 className="font-display text-3xl font-bold text-navy-900 sm:text-4xl">
            Cars for sale
          </h1>
          <p className="mt-3 text-navy-500">
            Browse verified imported vehicles, smart cars, EVs, luxury
            automobiles and SUVs. Use the filters to find your perfect ride.
          </p>
        </div>

        <div className="mt-8">
          <Suspense fallback={<FiltersFallback />}>
            <CatalogFilters
              type="car"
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
            emptyTitle="No vehicles match your filters"
            emptyMessage="Try adjusting or clearing your filters to see more vehicles."
            emptyAction={
              <Link href="/cars" className="btn-navy">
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
