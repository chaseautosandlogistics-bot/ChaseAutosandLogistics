import { getCurrentUser } from "@/lib/auth";
import { ProfileForm } from "@/components/dashboard/ProfileForm";
import { PasswordForm } from "@/components/dashboard/PasswordForm";
import { AddressManager } from "@/components/dashboard/AddressManager";
import type { AddressDTO } from "@/types";

export default async function SettingsPage() {
  const user = await getCurrentUser();

  if (!user) {
    return (
      <div className="card p-6">
        <h2 className="font-display text-lg font-bold text-navy-900">
          Account settings
        </h2>
        <p className="mt-2 text-sm text-navy-500">
          Please sign in to manage your account settings.
        </p>
      </div>
    );
  }

  const addresses: AddressDTO[] = (user.addresses ?? []).map((address) => ({
    _id: address._id?.toString(),
    label: address.label,
    street: address.street,
    city: address.city,
    state: address.state,
    country: address.country,
    postalCode: address.postalCode,
    isDefault: address.isDefault,
  }));

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-display text-xl font-bold text-navy-900">
          Account settings
        </h2>
        <p className="mt-1 text-sm text-navy-500">
          Manage your profile, password and delivery addresses.
        </p>
      </div>

      <ProfileForm
        initial={{
          fullName: user.fullName,
          email: user.email,
          phone: user.phone,
          avatar: user.avatar,
          emailVerified: user.emailVerified,
        }}
      />
      <PasswordForm />
      <AddressManager initialAddresses={addresses} />
    </div>
  );
}
