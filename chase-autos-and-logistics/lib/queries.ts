import { connectDB, isDbConfigured } from "@/lib/db";
import { getSession } from "@/lib/session";
import { Cart } from "@/models/Cart";
import { Wishlist } from "@/models/Wishlist";
import { getSettings } from "@/services/settings";
import type { IWebsiteSettings } from "@/models/WebsiteSettings";

interface HeaderData {
  user: { fullName: string; role: string; kind: "customer" | "staff" } | null;
  cartCount: number;
  wishlistCount: number;
}

/** Header data is best-effort: the site must still render without a database. */
export async function getHeaderData(): Promise<HeaderData> {
  const session = await getSession();
  const base: HeaderData = {
    user: session
      ? {
          fullName: session.name,
          role: session.role,
          kind: session.kind,
        }
      : null,
    cartCount: 0,
    wishlistCount: 0,
  };

  if (!session || session.kind !== "customer" || !isDbConfigured()) {
    return base;
  }

  try {
    await connectDB();
    const [cart, wishlist] = await Promise.all([
      Cart.findOne({ user: session.sub }).lean(),
      Wishlist.findOne({ user: session.sub }).lean(),
    ]);
    base.cartCount =
      cart?.items?.reduce((sum, item) => sum + (item.quantity || 0), 0) ?? 0;
    base.wishlistCount = wishlist?.items?.length ?? 0;
  } catch (error) {
    console.error("[HEADER_DATA_ERROR]", error);
  }

  return base;
}

export const FALLBACK_SETTINGS = {
  siteName: "Chase Autos and Logistics",
  slogan: "Drive Smart. Live Better.",
  contactEmail: "support@chaseautosandlogistics.com",
  contactPhone: "+234 800 000 0000",
  address: "Victoria Island, Lagos, Nigeria",
  deliveryFee: 25000,
  preorderDepositPercent: 30,
  freeDeliveryThreshold: 0,
  socialLinks: {},
  maintenanceMode: false,
} as unknown as IWebsiteSettings;

/** Settings are also best-effort so pages render before Mongo is connected. */
export async function getSettingsSafe(): Promise<IWebsiteSettings> {
  if (!isDbConfigured()) return FALLBACK_SETTINGS;
  try {
    return await getSettings();
  } catch (error) {
    console.error("[SETTINGS_ERROR]", error);
    return FALLBACK_SETTINGS;
  }
}
