import type { MetadataRoute } from "next";
import { absoluteUrl } from "@/lib/seo";
import { connectDB, isDbConfigured } from "@/lib/db";
import { Car } from "@/models/Car";
import { ElectronicsProduct } from "@/models/ElectronicsProduct";

export const revalidate = 3600;

const staticRoutes: MetadataRoute.Sitemap = [
  { url: absoluteUrl("/"), changeFrequency: "daily", priority: 1, lastModified: new Date() },
  { url: absoluteUrl("/cars"), changeFrequency: "daily", priority: 0.9 },
  { url: absoluteUrl("/electronics"), changeFrequency: "daily", priority: 0.9 },
  { url: absoluteUrl("/about-us"), changeFrequency: "monthly", priority: 0.6 },
  { url: absoluteUrl("/why-us"), changeFrequency: "monthly", priority: 0.6 },
  { url: absoluteUrl("/support"), changeFrequency: "monthly", priority: 0.5 },
];

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  if (!isDbConfigured()) return staticRoutes;

  try {
    await connectDB();
    const [cars, electronics] = await Promise.all([
      Car.find({ published: true })
        .select("slug updatedAt")
        .lean<{ slug: string; updatedAt?: Date }[]>(),
      ElectronicsProduct.find({ published: true })
        .select("slug updatedAt")
        .lean<{ slug: string; updatedAt?: Date }[]>(),
    ]);

    const carRoutes: MetadataRoute.Sitemap = cars.map((car) => ({
      url: absoluteUrl(`/cars/${car.slug}`),
      lastModified: car.updatedAt ? new Date(car.updatedAt) : undefined,
      changeFrequency: "weekly",
      priority: 0.8,
    }));

    const electronicsRoutes: MetadataRoute.Sitemap = electronics.map((item) => ({
      url: absoluteUrl(`/electronics/${item.slug}`),
      lastModified: item.updatedAt ? new Date(item.updatedAt) : undefined,
      changeFrequency: "weekly",
      priority: 0.8,
    }));

    return [...staticRoutes, ...carRoutes, ...electronicsRoutes];
  } catch {
    return staticRoutes;
  }
}
