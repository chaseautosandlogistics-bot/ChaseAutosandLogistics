import type { Metadata } from "next";
import { SITE } from "@/lib/constants";

/** Canonical production host. Prefer an env override, otherwise the live domain. */
export const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL ||
  process.env.NEXT_PUBLIC_APP_URL ||
  "https://www.chaseautosandlogistics.com"
).replace(/\/+$/, "");

export const SITE_NAME = SITE.name;
export const SITE_TAGLINE = SITE.slogan;
export const SITE_LOCALE = "en_NG";
export const SITE_LANGUAGE = "en-NG";

/** Default social-share image (1200x630) and brand logo used in rich results. */
export const OG_IMAGE = "/og-image.jpg";
export const LOGO = "/logo.svg";

export const DEFAULT_DESCRIPTION =
  "Chase Autos and Logistics is Nigeria's trusted marketplace for imported cars, EVs, SUVs and premium electronics — verified inventory, secure Paystack payments, flexible preorders and nationwide delivery.";

export const DEFAULT_KEYWORDS = [
  "Chase Autos and Logistics",
  "buy cars Nigeria",
  "imported cars for sale",
  "electric vehicles Nigeria",
  "luxury cars Lagos",
  "SUVs for sale",
  "preorder cars",
  "buy electronics Nigeria",
  "laptops and smartphones",
  "smart home devices",
];

/** Build an absolute URL from a site-relative path. */
export function absoluteUrl(path = "/"): string {
  if (/^https?:\/\//i.test(path)) return path;
  return `${SITE_URL}${path.startsWith("/") ? path : `/${path}`}`;
}

function resolveImage(image?: string): string {
  if (image && /^https?:\/\//i.test(image)) return image;
  if (image && image.startsWith("/")) return absoluteUrl(image);
  return absoluteUrl(OG_IMAGE);
}

interface BuildMetadataOptions {
  title?: string;
  description?: string;
  /** Site-relative canonical path, e.g. "/cars". */
  path?: string;
  keywords?: string[];
  /** Absolute product image URL; non-http values fall back to the brand OG image. */
  image?: string;
  imageAlt?: string;
  type?: "website" | "article";
  noIndex?: boolean;
}

/** Produce a complete, consistent Metadata object for a public page. */
export function buildMetadata({
  title,
  description = DEFAULT_DESCRIPTION,
  path = "/",
  keywords,
  image,
  imageAlt,
  type = "website",
  noIndex = false,
}: BuildMetadataOptions = {}): Metadata {
  const canonical = absoluteUrl(path);
  const ogImage = resolveImage(image);
  const resolvedTitle = title ?? SITE_NAME;

  return {
    title,
    description,
    keywords,
    alternates: { canonical },
    openGraph: {
      type,
      url: canonical,
      title: resolvedTitle,
      description,
      siteName: SITE_NAME,
      locale: SITE_LOCALE,
      images: [{ url: ogImage, width: 1200, height: 630, alt: imageAlt ?? resolvedTitle }],
    },
    twitter: {
      card: "summary_large_image",
      title: resolvedTitle,
      description,
      images: [ogImage],
    },
    ...(noIndex ? { robots: { index: false, follow: false } } : {}),
  };
}

export type JsonLdData = Record<string, unknown>;

/** Organization / AutoDealer schema (sitelinks + knowledge panel). */
export function organizationJsonLd(): JsonLdData {
  return {
    "@context": "https://schema.org",
    "@type": "AutoDealer",
    "@id": `${SITE_URL}/#organization`,
    name: SITE_NAME,
    alternateName: "Chase Autos",
    url: SITE_URL,
    logo: { "@type": "ImageObject", url: absoluteUrl(LOGO) },
    image: absoluteUrl(OG_IMAGE),
    description: DEFAULT_DESCRIPTION,
    slogan: SITE_TAGLINE,
    email: SITE.email,
    telephone: SITE.phone,
    address: {
      "@type": "PostalAddress",
      streetAddress: "Victoria Island",
      addressLocality: "Lagos",
      addressRegion: "Lagos",
      addressCountry: "NG",
    },
    areaServed: { "@type": "Country", name: "Nigeria" },
    currenciesAccepted: "NGN",
    paymentAccepted: "Card, Bank Transfer, USSD",
    priceRange: "₦₦₦",
    contactPoint: [
      {
        "@type": "ContactPoint",
        telephone: SITE.phone,
        email: SITE.email,
        contactType: "customer service",
        areaServed: "NG",
        availableLanguage: ["English"],
      },
    ],
  };
}

/** WebSite schema with a sitelinks search box. */
export function websiteJsonLd(): JsonLdData {
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    "@id": `${SITE_URL}/#website`,
    url: SITE_URL,
    name: SITE_NAME,
    description: DEFAULT_DESCRIPTION,
    inLanguage: SITE_LANGUAGE,
    publisher: { "@id": `${SITE_URL}/#organization` },
    potentialAction: {
      "@type": "SearchAction",
      target: {
        "@type": "EntryPoint",
        urlTemplate: `${SITE_URL}/cars?q={search_term_string}`,
      },
      "query-input": "required name=search_term_string",
    },
  };
}

/** BreadcrumbList schema from an ordered list of crumbs. */
export function breadcrumbJsonLd(
  items: { name: string; url: string }[]
): JsonLdData {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.name,
      item: absoluteUrl(item.url),
    })),
  };
}

const AVAILABILITY_MAP: Record<string, string> = {
  available: "https://schema.org/InStock",
  preorder: "https://schema.org/PreOrder",
  out_of_stock: "https://schema.org/OutOfStock",
};

interface ProductJsonLdArgs {
  name: string;
  description: string;
  url: string;
  sku: string;
  brand: string;
  price: number;
  availability: string;
  images?: string[];
  category?: string;
  condition?: string;
  rating?: number;
  reviewCount?: number;
}

/** Product schema with a single offer, used on detail pages. */
export function productJsonLd(product: ProductJsonLdArgs): JsonLdData {
  const images = (product.images ?? []).filter((url) => /^https?:\/\//i.test(url));
  const isUsed =
    product.condition != null &&
    /used|pre-owned|certified/i.test(product.condition);

  const data: JsonLdData = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.name,
    description: product.description,
    sku: product.sku,
    url: product.url,
    brand: { "@type": "Brand", name: product.brand },
    category: product.category,
    offers: {
      "@type": "Offer",
      url: product.url,
      priceCurrency: "NGN",
      price: product.price,
      availability:
        AVAILABILITY_MAP[product.availability] ?? "https://schema.org/InStock",
      itemCondition: isUsed
        ? "https://schema.org/UsedCondition"
        : "https://schema.org/NewCondition",
      seller: { "@id": `${SITE_URL}/#organization` },
    },
  };

  if (images.length > 0) data.image = images;
  if (product.rating && product.reviewCount) {
    data.aggregateRating = {
      "@type": "AggregateRating",
      ratingValue: product.rating,
      reviewCount: product.reviewCount,
    };
  }

  return data;
}

/** FAQPage schema from question/answer pairs. */
export function faqJsonLd(items: { question: string; answer: string }[]): JsonLdData {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: items.map((item) => ({
      "@type": "Question",
      name: item.question,
      acceptedAnswer: { "@type": "Answer", text: item.answer },
    })),
  };
}
