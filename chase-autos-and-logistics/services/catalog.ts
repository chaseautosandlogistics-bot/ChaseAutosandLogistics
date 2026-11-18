import { connectDB, isDbConfigured } from "@/lib/db";
import { parsePagination } from "@/lib/api";
import { slugify } from "@/lib/utils";
import { Car, type ICar } from "@/models/Car";
import { ElectronicsProduct } from "@/models/ElectronicsProduct";
import { Category } from "@/models/Category";
import { Review } from "@/models/Review";
import type { ProductCardData } from "@/types";
import type { ProductType } from "@/lib/constants";

export interface CatalogFilters {
  q?: string;
  category?: string;
  brand?: string;
  condition?: string;
  availability?: string;
  minPrice?: number;
  maxPrice?: number;
  sort?: "newest" | "price_asc" | "price_desc" | "rating";
  featured?: boolean;
  page?: number;
  limit?: number;
  includeUnpublished?: boolean;
}

export interface CatalogResult {
  items: ProductCardData[];
  total: number;
  page: number;
  limit: number;
  pages: number;
}

function escapeRegex(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

/** Parse catalog filters from a request URL (shared by API routes and pages). */
export function parseCatalogFilters(url: string): CatalogFilters {
  const { page, limit, params } = parsePagination(url, 12);
  const num = (key: string) =>
    params.get(key) ? Number(params.get(key)) : undefined;

  return {
    page,
    limit,
    q: params.get("q") || undefined,
    category: params.get("category") || undefined,
    brand: params.get("brand") || undefined,
    condition: params.get("condition") || undefined,
    availability: params.get("availability") || undefined,
    minPrice: num("minPrice"),
    maxPrice: num("maxPrice"),
    sort: (params.get("sort") as CatalogFilters["sort"]) || "newest",
    featured: params.get("featured") === "true" ? true : undefined,
  };
}

/** Normalise a raw car/electronics document into the shared card shape. */
export function toProductCard(
  doc: Record<string, unknown> & { _id: { toString(): string } },
  type: ProductType
): ProductCardData {
  const meta: string[] = [];
  if (type === "car") {
    if (doc.year) meta.push(String(doc.year));
    if (doc.transmission) meta.push(String(doc.transmission));
    if (doc.fuelType) meta.push(String(doc.fuelType));
    if (doc.condition) meta.push(String(doc.condition));
  } else {
    if (doc.category) meta.push(String(doc.category));
    if (doc.warranty) meta.push(String(doc.warranty));
  }

  const images = (doc.images as string[] | undefined) ?? [];

  return {
    id: doc._id.toString(),
    productType: type,
    name: String(doc.name ?? ""),
    slug: String(doc.slug ?? ""),
    image: images[0],
    brand: String(doc.brand ?? ""),
    price: Number(doc.price ?? 0),
    discountedPrice: doc.discountedPrice ? Number(doc.discountedPrice) : undefined,
    category: String(doc.category ?? ""),
    availability:
      (doc.availability as ProductCardData["availability"]) ?? "available",
    rating: Number(doc.rating ?? 0),
    reviewCount: Number(doc.reviewCount ?? 0),
    meta,
    href: type === "car" ? `/cars/${doc.slug}` : `/electronics/${doc.slug}`,
  };
}

function buildQuery(
  filters: CatalogFilters,
  type: ProductType
): Record<string, unknown> {
  const query: Record<string, unknown> = {};

  if (!filters.includeUnpublished) query.published = true;
  if (filters.category) query.category = filters.category;
  if (filters.brand) query.brand = filters.brand;
  if (filters.availability) query.availability = filters.availability;
  if (type === "car" && filters.condition) query.condition = filters.condition;
  if (filters.featured) query.featured = true;

  if (filters.minPrice !== undefined || filters.maxPrice !== undefined) {
    const price: Record<string, number> = {};
    if (filters.minPrice !== undefined) price.$gte = filters.minPrice;
    if (filters.maxPrice !== undefined) price.$lte = filters.maxPrice;
    query.price = price;
  }

  if (filters.q) {
    const rx = new RegExp(escapeRegex(filters.q), "i");
    query.$or = [{ name: rx }, { brand: rx }, { category: rx }];
  }

  return query;
}

const SORTS: Record<string, Record<string, 1 | -1>> = {
  newest: { createdAt: -1 },
  price_asc: { price: 1 },
  price_desc: { price: -1 },
  rating: { rating: -1 },
};

export async function listProducts(
  type: ProductType,
  filters: CatalogFilters = {}
): Promise<CatalogResult> {
  const page = Math.max(1, filters.page ?? 1);
  const limit = Math.min(48, Math.max(1, filters.limit ?? 12));

  if (!isDbConfigured()) {
    return { items: [], total: 0, page, limit, pages: 1 };
  }

  await connectDB();
  const model = (type === "car" ? Car : ElectronicsProduct) as typeof Car;
  const query = buildQuery(filters, type);
  const sort = SORTS[filters.sort ?? "newest"];

  const [docs, total] = await Promise.all([
    model.find(query).sort(sort).skip((page - 1) * limit).limit(limit).lean(),
    model.countDocuments(query),
  ]);

  return {
    items: docs.map((doc) => toProductCard(doc as never, type)),
    total,
    page,
    limit,
    pages: Math.ceil(total / limit) || 1,
  };
}

export async function getProductBySlug(type: ProductType, slug: string) {
  if (!isDbConfigured()) return null;
  await connectDB();
  const model = (type === "car" ? Car : ElectronicsProduct) as typeof Car;
  return model.findOne({ slug }).lean();
}

/** Produce a URL-safe slug that is unique within the product collection. */
export async function uniqueProductSlug(
  type: ProductType,
  name: string,
  excludeId?: string
): Promise<string> {
  await connectDB();
  const model = (type === "car" ? Car : ElectronicsProduct) as typeof Car;
  const base = slugify(name) || "item";
  let slug = base;
  let counter = 1;

  for (;;) {
    const existing = await model.findOne({ slug }).select("_id").lean();
    if (!existing || (excludeId && existing._id.toString() === excludeId)) break;
    counter += 1;
    slug = `${base}-${counter}`;
  }

  return slug;
}

export async function getRelatedProducts(
  type: ProductType,
  category: string,
  excludeId: string,
  limit = 4
): Promise<ProductCardData[]> {
  if (!isDbConfigured()) return [];
  await connectDB();
  const model = (type === "car" ? Car : ElectronicsProduct) as typeof Car;
  const docs = await model
    .find({ published: true, category, _id: { $ne: excludeId } })
    .sort({ rating: -1, createdAt: -1 })
    .limit(limit)
    .lean();
  return docs.map((doc) => toProductCard(doc as never, type));
}

export async function getFeaturedProducts(limit = 8): Promise<ProductCardData[]> {
  if (!isDbConfigured()) return [];
  await connectDB();
  const [cars, electronics] = await Promise.all([
    Car.find({ published: true, featured: true })
      .sort({ createdAt: -1 })
      .limit(limit)
      .lean(),
    ElectronicsProduct.find({ published: true, featured: true })
      .sort({ createdAt: -1 })
      .limit(limit)
      .lean(),
  ]);

  const cards = [
    ...cars.map((c) => toProductCard(c as never, "car")),
    ...electronics.map((e) => toProductCard(e as never, "electronics")),
  ];
  return cards.slice(0, limit);
}

export async function getLatestProducts(
  type: ProductType,
  limit = 4
): Promise<ProductCardData[]> {
  const result = await listProducts(type, { limit, sort: "newest" });
  return result.items;
}

export async function getCategories(type?: ProductType) {
  if (!isDbConfigured()) return [];
  await connectDB();
  const query = type ? { type, isActive: true } : { isActive: true };
  return Category.find(query).sort({ order: 1, name: 1 }).lean();
}

export async function getBrands(type: ProductType): Promise<string[]> {
  if (!isDbConfigured()) return [];
  await connectDB();
  const model = (type === "car" ? Car : ElectronicsProduct) as typeof Car;
  const brands = await model.distinct("brand", { published: true });
  return (brands as string[]).filter(Boolean).sort();
}

export async function getProductReviews(
  type: ProductType,
  productId: string,
  limit = 20
) {
  if (!isDbConfigured()) return [];
  await connectDB();
  return Review.find({
    productType: type,
    productId,
    status: "approved",
  })
    .sort({ createdAt: -1 })
    .limit(limit)
    .lean();
}

/** Recompute a product's aggregate rating/review count from approved reviews. */
export async function syncProductRating(type: ProductType, productId: string) {
  await connectDB();
  const stats = await Review.aggregate<{ avg: number; count: number }>([
    {
      $match: {
        productType: type,
        productId: new (await import("mongoose")).default.Types.ObjectId(productId),
        status: "approved",
      },
    },
    { $group: { _id: null, avg: { $avg: "$rating" }, count: { $sum: 1 } } },
  ]);

  const avg = stats[0]?.avg ?? 0;
  const count = stats[0]?.count ?? 0;
  const model = (type === "car" ? Car : ElectronicsProduct) as typeof Car;
  await model.updateOne(
    { _id: productId },
    { rating: Math.round(avg * 10) / 10, reviewCount: count }
  );
}

export type CarDoc = ICar;
