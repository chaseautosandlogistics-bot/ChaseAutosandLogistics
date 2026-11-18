import { isDbConfigured } from "@/lib/db";
import { getSettings } from "@/services/settings";
import { AdminPageHeader } from "@/components/admin/AdminUI";
import { SettingsForm } from "@/components/admin/SettingsForm";
import { toDTO, type SettingsDTO } from "@/components/admin/types";

export const dynamic = "force-dynamic";

const FALLBACK_SETTINGS: SettingsDTO = {
  siteName: "Chase Autos and Logistics",
  slogan: "Drive Smart. Live Better.",
  logoUrl: "",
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

export default async function AdminSettingsPage() {
  let settings = FALLBACK_SETTINGS;

  if (isDbConfigured()) {
    try {
      settings = toDTO<SettingsDTO>(await getSettings());
    } catch {
      settings = FALLBACK_SETTINGS;
    }
  }

  return (
    <div>
      <AdminPageHeader
        title="Settings"
        description="Configure store identity, commerce rules and social links."
      />
      <SettingsForm settings={settings} />
    </div>
  );
}
