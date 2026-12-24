import { HomeHero } from "@/components/home/HomeHero";
import { buildMetadata } from "@/lib/seo";
import { CategoryShowcase } from "@/components/home/CategoryShowcase";
import { FeaturedSection } from "@/components/home/FeaturedSection";
import { LatestSection } from "@/components/home/LatestSection";
import { WhyChooseUs } from "@/components/home/WhyChooseUs";
import { StatsBand } from "@/components/home/StatsBand";
import { Testimonials } from "@/components/home/Testimonials";
import { CtaBand } from "@/components/home/CtaBand";
import { getFeaturedProducts, getLatestProducts } from "@/services/catalog";

export const metadata = buildMetadata({
  title: "Drive Smart. Live Better.",
  description:
    "Buy imported vehicles, EVs, smart cars and premium electronics in Nigeria. Verified imports, secure Paystack payments, flexible preorders and nationwide delivery.",
  path: "/",
  keywords: [
    "buy cars Nigeria",
    "imported vehicles",
    "electric vehicles",
    "smart cars",
    "premium electronics",
    "Chase Autos and Logistics",
  ],
});

export default async function HomePage() {
  const [featured, latestCars, latestElectronics] = await Promise.all([
    getFeaturedProducts(8),
    getLatestProducts("car", 4),
    getLatestProducts("electronics", 4),
  ]);

  const heroImage =
    featured.find((product) => product.productType === "car")?.image ??
    featured[0]?.image;

  return (
    <>
      <HomeHero image={heroImage} />
      <CategoryShowcase />
      <FeaturedSection products={featured} />
      <LatestSection
        title="Latest vehicles"
        subtitle="Freshly imported cars, SUVs and electric vehicles."
        products={latestCars}
        viewAllHref="/cars"
      />
      <LatestSection
        title="Latest electronics"
        subtitle="New arrivals in laptops, phones, audio and smart gadgets."
        products={latestElectronics}
        viewAllHref="/electronics"
      />
      <WhyChooseUs />
      <StatsBand />
      <Testimonials />
      <CtaBand />
    </>
  );
}
