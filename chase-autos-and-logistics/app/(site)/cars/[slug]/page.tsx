import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import { Gauge, Palette, Settings2, Users } from "lucide-react";
import { Breadcrumbs } from "@/components/catalog/Breadcrumbs";
import { ProductGallery } from "@/components/product/ProductGallery";
import { PurchasePanel } from "@/components/product/PurchasePanel";
import { ProductSpecs } from "@/components/product/ProductSpecs";
import { PreorderExplainer } from "@/components/product/PreorderExplainer";
import {
  ReviewSection,
  type ReviewItem,
} from "@/components/product/ReviewSection";
import { ProductCard } from "@/components/ui/ProductCard";
import { StatusBadge } from "@/components/ui/Badge";
import { Rating } from "@/components/ui/Feedback";
import {
  getProductBySlug,
  getProductReviews,
  getRelatedProducts,
} from "@/services/catalog";
import { calculateDiscountPercent, formatNaira, formatNumber, truncate } from "@/lib/utils";

interface CarDetail {
  _id: { toString(): string };
  name: string;
  slug: string;
  brand: string;
  modelName: string;
  year: number;
  category: string;
  price: number;
  discountedPrice?: number;
  description: string;
  condition: string;
  mileage: number;
  transmission: string;
  fuelType: string;
  engineCapacity?: string;
  colour?: string;
  images: string[];
  availability: "available" | "preorder" | "out_of_stock";
  stockQuantity: number;
  preorderEnabled: boolean;
  preorderDepositPercent: number;
  estimatedDelivery?: string;
  specs?: Record<string, string>;
  rating: number;
  reviewCount: number;
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const doc = (await getProductBySlug("car", slug)) as unknown as CarDetail | null;
  if (!doc) return { title: "Vehicle not found" };
  return {
    title: doc.name,
    description: truncate(doc.description, 160),
  };
}

export default async function CarDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const doc = (await getProductBySlug("car", slug)) as unknown as CarDetail | null;
  if (!doc) notFound();

  const productId = doc._id.toString();
  const [reviews, related] = await Promise.all([
    getProductReviews("car", productId),
    getRelatedProducts("car", doc.category, productId, 4),
  ]);

  const initialReviews: ReviewItem[] = reviews.map((review) => ({
    id: review._id.toString(),
    userName: review.userName,
    rating: review.rating,
    title: review.title,
    comment: review.comment,
    createdAt: new Date(review.createdAt).toISOString(),
  }));

  const discount = calculateDiscountPercent(doc.price, doc.discountedPrice);
  const displayPrice = doc.discountedPrice || doc.price;
  const isPreorder = doc.availability !== "available";

  const metaChips = [
    String(doc.year),
    doc.transmission,
    doc.fuelType,
    doc.condition,
  ].filter(Boolean);

  const facts: { label: string; value: string }[] = [
    { label: "Brand", value: doc.brand },
    { label: "Model", value: doc.modelName },
    { label: "Category", value: doc.category },
    { label: "Year", value: String(doc.year) },
    { label: "Condition", value: doc.condition },
    { label: "Mileage", value: `${formatNumber(doc.mileage)} km` },
    { label: "Transmission", value: doc.transmission },
    { label: "Fuel type", value: doc.fuelType },
  ];
  if (doc.engineCapacity) facts.push({ label: "Engine", value: doc.engineCapacity });
  if (doc.colour) facts.push({ label: "Colour", value: doc.colour });

  return (
    <div className="container-page py-10 lg:py-14">
      <Breadcrumbs items={[{ label: "Cars", href: "/cars" }, { label: doc.name }]} />

      <div className="mt-6 grid gap-10 lg:grid-cols-2">
        <ProductGallery images={doc.images ?? []} alt={doc.name} />

        <div>
          <p className="text-sm font-semibold uppercase tracking-wide text-brand-red">
            {doc.brand}
          </p>
          <h1 className="mt-2 font-display text-3xl font-bold text-navy-900 sm:text-4xl">
            {doc.name}
          </h1>

          <div className="mt-3">
            <Rating value={doc.rating} count={doc.reviewCount} size="md" />
          </div>

          <div className="mt-5 flex flex-wrap items-end gap-3">
            <span className="font-display text-3xl font-bold text-navy-900">
              {formatNaira(displayPrice)}
            </span>
            {discount > 0 && (
              <>
                <span className="text-lg text-navy-400 line-through">
                  {formatNaira(doc.price)}
                </span>
                <span className="badge bg-brand-red text-white">
                  -{discount}%
                </span>
              </>
            )}
          </div>

          <div className="mt-4 flex flex-wrap items-center gap-3">
            <StatusBadge status={doc.availability} />
            {doc.stockQuantity > 0 && doc.availability === "available" && (
              <span className="text-sm text-navy-500">
                {doc.stockQuantity} in stock
              </span>
            )}
          </div>

          <p className="mt-5 leading-relaxed text-navy-600">
            {truncate(doc.description, 260)}
          </p>

          <div className="mt-5 flex flex-wrap gap-2">
            {metaChips.map((chip) => (
              <span
                key={chip}
                className="rounded-lg bg-navy-50 px-3 py-1.5 text-xs font-medium text-navy-600"
              >
                {chip}
              </span>
            ))}
          </div>

          <div className="mt-6">
            <PurchasePanel
              slug={doc.slug}
              product={{
                id: productId,
                productType: "car",
                name: doc.name,
                price: doc.price,
                discountedPrice: doc.discountedPrice,
                availability: doc.availability,
                preorderEnabled: doc.preorderEnabled,
                preorderDepositPercent: doc.preorderDepositPercent,
                stockQuantity: doc.stockQuantity,
                estimatedDelivery: doc.estimatedDelivery,
              }}
            />
          </div>
        </div>
      </div>

      {isPreorder && doc.preorderEnabled && (
        <PreorderExplainer
          depositPercent={doc.preorderDepositPercent}
          price={displayPrice}
        />
      )}

      <div className="mt-14 grid gap-10 lg:grid-cols-3">
        <div className="space-y-12 lg:col-span-2">
          <section id="description">
            <h2 className="font-display text-xl font-bold text-navy-900">
              Description
            </h2>
            <p className="mt-4 whitespace-pre-line leading-relaxed text-navy-600">
              {doc.description}
            </p>
          </section>

          <section id="specifications">
            <h2 className="font-display text-xl font-bold text-navy-900">
              Specifications
            </h2>
            <div className="mt-4">
              <ProductSpecs specs={doc.specs} />
            </div>
          </section>

          <section id="reviews">
            <ReviewSection
              productType="car"
              productId={productId}
              initialReviews={initialReviews}
            />
          </section>
        </div>

        <aside>
          <div className="card p-6">
            <h2 className="font-display text-lg font-semibold text-navy-900">
              Key details
            </h2>
            <dl className="mt-4 space-y-3">
              {facts.map((fact) => (
                <div
                  key={fact.label}
                  className="flex items-center justify-between gap-4 border-b border-navy-100 pb-2 text-sm last:border-0"
                >
                  <dt className="text-navy-500">{fact.label}</dt>
                  <dd className="text-right font-medium text-navy-900">
                    {fact.value}
                  </dd>
                </div>
              ))}
            </dl>

            <div className="mt-6 grid grid-cols-2 gap-3 text-xs text-navy-500">
              <span className="flex items-center gap-2">
                <Gauge className="h-4 w-4 text-brand-red" /> NHTSA inspected
              </span>
              <span className="flex items-center gap-2">
                <Settings2 className="h-4 w-4 text-brand-red" /> Fully serviced
              </span>
              <span className="flex items-center gap-2">
                <Palette className="h-4 w-4 text-brand-red" /> Colour assured
              </span>
              <span className="flex items-center gap-2">
                <Users className="h-4 w-4 text-brand-red" /> One owner docs
              </span>
            </div>
          </div>
        </aside>
      </div>

      {related.length > 0 && (
        <section className="mt-14">
          <div className="flex items-center justify-between gap-4">
            <h2 className="font-display text-xl font-bold text-navy-900">
              Related vehicles
            </h2>
            <Link href="/cars" className="btn-ghost text-brand-red">
              View all
            </Link>
          </div>
          <div className="mt-6 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {related.map((item) => (
              <ProductCard key={item.id} product={item} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
