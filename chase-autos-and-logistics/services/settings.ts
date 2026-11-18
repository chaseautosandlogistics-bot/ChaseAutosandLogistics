import { connectDB } from "@/lib/db";
import { WebsiteSettings, type IWebsiteSettings } from "@/models/WebsiteSettings";
import { WebsiteContent } from "@/models/WebsiteContent";

const DEFAULT_SETTINGS = {
  siteName: "Chase Autos and Logistics",
  slogan: "Drive Smart. Live Better.",
  contactEmail: "support@chaseautosandlogistics.com",
  contactPhone: "+234 800 000 0000",
  address: "Victoria Island, Lagos, Nigeria",
  currency: "NGN",
  deliveryFee: 25000,
  preorderDepositPercent: 30,
  freeDeliveryThreshold: 0,
  socialLinks: {},
  maintenanceMode: false,
};

export async function getSettings(): Promise<IWebsiteSettings> {
  await connectDB();
  const existing = await WebsiteSettings.findOne();
  if (existing) return existing;
  const created = await WebsiteSettings.create(DEFAULT_SETTINGS);
  return created;
}

export async function updateSettings(
  data: Partial<IWebsiteSettings>,
  updatedBy?: string
) {
  await connectDB();
  const settings = await getSettings();
  Object.assign(settings, data, { updatedBy });
  await settings.save();
  return settings;
}

export async function getContentMap(
  section?: string
): Promise<Record<string, unknown>> {
  await connectDB();
  const query = section ? { section } : {};
  const docs = await WebsiteContent.find(query).lean();
  return docs.reduce<Record<string, unknown>>((acc, doc) => {
    acc[doc.key] = doc.value;
    return acc;
  }, {});
}

export async function getContentValue<T = unknown>(
  key: string,
  fallback: T
): Promise<T> {
  await connectDB();
  const doc = await WebsiteContent.findOne({ key }).lean();
  return (doc?.value as T) ?? fallback;
}

export async function setContentValue(params: {
  key: string;
  section: string;
  value: unknown;
  updatedBy?: string;
}) {
  await connectDB();
  return WebsiteContent.findOneAndUpdate(
    { key: params.key },
    {
      key: params.key,
      section: params.section,
      value: params.value,
      updatedBy: params.updatedBy,
    },
    { upsert: true, new: true }
  );
}
