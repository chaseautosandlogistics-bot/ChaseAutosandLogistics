import Link from "next/link";
import { requireUser } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import { Wishlist } from "@/models/Wishlist";
import { WishlistManager } from "@/components/dashboard/WishlistManager";
import type { ProductCardData } from "@/types";

export default async function WishlistPage() {
  const user = await requireUser();
  await connectDB();
  const wishlist = await Wishlist.findOne({ user: user._id }).lean();

  const items: ProductCardData[] = (wishlist?.items ?? []).map((item) => ({
    id: item.productId.toString(),
    productType: item.productType,
    name: item.name,
    slug: item.slug,
    image: item.image,
    brand: "",
    price: item.price,
    category: "",
    availability: "available",
    rating: 0,
    reviewCount: 0,
    href:
      item.productType === "car"
        ? `/cars/${item.slug}`
        : `/electronics/${item.slug}`,
  }));

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-display text-xl font-bold text-navy-900">
            My wishlist
          </h2>
          <p className="mt-1 text-sm text-navy-500">
            Products you&apos;ve saved for later.
          </p>
        </div>
        <Link href="/cars" className="btn-outline !py-2.5">
          Continue shopping
        </Link>
      </div>

      <WishlistManager initialItems={items} />
    </div>
  );
}
