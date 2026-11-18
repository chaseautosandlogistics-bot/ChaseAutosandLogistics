"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Save } from "lucide-react";
import { apiFetch } from "@/lib/client";
import { useToast } from "@/components/providers/ToastProvider";
import { Button } from "@/components/ui/Button";
import { Checkbox, Field, Input } from "@/components/ui/Form";
import { settingsSchema } from "@/lib/validators";
import type { SettingsDTO } from "@/components/admin/types";

interface SettingsFormState {
  siteName: string;
  slogan: string;
  logoUrl: string;
  contactEmail: string;
  contactPhone: string;
  address: string;
  currency: string;
  deliveryFee: string;
  preorderDepositPercent: string;
  freeDeliveryThreshold: string;
  facebook: string;
  instagram: string;
  twitter: string;
  linkedin: string;
  youtube: string;
  maintenanceMode: boolean;
}

function fromSettings(settings: SettingsDTO): SettingsFormState {
  return {
    siteName: settings.siteName,
    slogan: settings.slogan,
    logoUrl: settings.logoUrl ?? "",
    contactEmail: settings.contactEmail,
    contactPhone: settings.contactPhone,
    address: settings.address,
    currency: settings.currency,
    deliveryFee: String(settings.deliveryFee),
    preorderDepositPercent: String(settings.preorderDepositPercent),
    freeDeliveryThreshold: String(settings.freeDeliveryThreshold),
    facebook: settings.socialLinks?.facebook ?? "",
    instagram: settings.socialLinks?.instagram ?? "",
    twitter: settings.socialLinks?.twitter ?? "",
    linkedin: settings.socialLinks?.linkedin ?? "",
    youtube: settings.socialLinks?.youtube ?? "",
    maintenanceMode: settings.maintenanceMode,
  };
}

export function SettingsForm({ settings }: { settings: SettingsDTO }) {
  const router = useRouter();
  const { success, error: toastError } = useToast();
  const [form, setForm] = useState<SettingsFormState>(fromSettings(settings));
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState(false);

  function set<K extends keyof SettingsFormState>(
    key: K,
    value: SettingsFormState[K]
  ) {
    setForm((prev) => ({ ...prev, [key]: value }));
  }

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    setErrors({});

    const payload = {
      siteName: form.siteName.trim(),
      slogan: form.slogan.trim(),
      logoUrl: form.logoUrl.trim(),
      contactEmail: form.contactEmail.trim(),
      contactPhone: form.contactPhone.trim(),
      address: form.address.trim(),
      currency: form.currency.trim() || "NGN",
      deliveryFee: Number(form.deliveryFee || 0),
      preorderDepositPercent: Number(form.preorderDepositPercent || 0),
      freeDeliveryThreshold: Number(form.freeDeliveryThreshold || 0),
      socialLinks: {
        facebook: form.facebook.trim(),
        instagram: form.instagram.trim(),
        twitter: form.twitter.trim(),
        linkedin: form.linkedin.trim(),
        youtube: form.youtube.trim(),
      },
      maintenanceMode: form.maintenanceMode,
    };

    const parsed = settingsSchema.safeParse(payload);
    if (!parsed.success) {
      const fieldErrors: Record<string, string> = {};
      for (const issue of parsed.error.issues) {
        const key = String(issue.path.join(".") ?? "");
        if (key && !fieldErrors[key]) fieldErrors[key] = issue.message;
      }
      setErrors(fieldErrors);
      toastError(parsed.error.issues[0]?.message || "Please check the form.");
      return;
    }

    setSaving(true);
    try {
      await apiFetch("/api/admin/settings", {
        method: "PATCH",
        body: JSON.stringify(parsed.data),
      });
      success("Settings saved.");
      router.refresh();
    } catch (err) {
      toastError(err instanceof Error ? err.message : "Could not save settings.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={submit} className="space-y-6">
      <section className="card space-y-4 p-5">
        <h2 className="font-display text-base font-bold text-navy-900">
          Store details
        </h2>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Field label="Site name" htmlFor="set-name" error={errors.siteName}>
            <Input
              id="set-name"
              value={form.siteName}
              onChange={(e) => set("siteName", e.target.value)}
            />
          </Field>
          <Field label="Slogan" htmlFor="set-slogan" error={errors.slogan}>
            <Input
              id="set-slogan"
              value={form.slogan}
              onChange={(e) => set("slogan", e.target.value)}
            />
          </Field>
          <Field label="Logo URL" htmlFor="set-logo" error={errors.logoUrl}>
            <Input
              id="set-logo"
              value={form.logoUrl}
              onChange={(e) => set("logoUrl", e.target.value)}
              placeholder="https://…"
            />
          </Field>
          <Field label="Currency" htmlFor="set-currency" error={errors.currency}>
            <Input
              id="set-currency"
              value={form.currency}
              onChange={(e) => set("currency", e.target.value)}
              placeholder="NGN"
            />
          </Field>
        </div>
      </section>

      <section className="card space-y-4 p-5">
        <h2 className="font-display text-base font-bold text-navy-900">
          Contact information
        </h2>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Field label="Contact email" htmlFor="set-email" error={errors.contactEmail}>
            <Input
              id="set-email"
              type="email"
              value={form.contactEmail}
              onChange={(e) => set("contactEmail", e.target.value)}
            />
          </Field>
          <Field label="Contact phone" htmlFor="set-phone" error={errors.contactPhone}>
            <Input
              id="set-phone"
              value={form.contactPhone}
              onChange={(e) => set("contactPhone", e.target.value)}
            />
          </Field>
        </div>
        <Field label="Address" htmlFor="set-address" error={errors.address}>
          <Input
            id="set-address"
            value={form.address}
            onChange={(e) => set("address", e.target.value)}
          />
        </Field>
      </section>

      <section className="card space-y-4 p-5">
        <h2 className="font-display text-base font-bold text-navy-900">
          Commerce
        </h2>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <Field label="Delivery fee (₦)" htmlFor="set-delivery" error={errors.deliveryFee}>
            <Input
              id="set-delivery"
              type="number"
              value={form.deliveryFee}
              onChange={(e) => set("deliveryFee", e.target.value)}
            />
          </Field>
          <Field
            label="Preorder deposit (%)"
            htmlFor="set-deposit"
            error={errors.preorderDepositPercent}
          >
            <Input
              id="set-deposit"
              type="number"
              value={form.preorderDepositPercent}
              onChange={(e) => set("preorderDepositPercent", e.target.value)}
            />
          </Field>
          <Field
            label="Free delivery threshold (₦)"
            htmlFor="set-threshold"
            error={errors.freeDeliveryThreshold}
          >
            <Input
              id="set-threshold"
              type="number"
              value={form.freeDeliveryThreshold}
              onChange={(e) => set("freeDeliveryThreshold", e.target.value)}
            />
          </Field>
        </div>
      </section>

      <section className="card space-y-4 p-5">
        <h2 className="font-display text-base font-bold text-navy-900">
          Social links
        </h2>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Field label="Facebook" htmlFor="set-fb">
            <Input
              id="set-fb"
              value={form.facebook}
              onChange={(e) => set("facebook", e.target.value)}
              placeholder="https://facebook.com/…"
            />
          </Field>
          <Field label="Instagram" htmlFor="set-ig">
            <Input
              id="set-ig"
              value={form.instagram}
              onChange={(e) => set("instagram", e.target.value)}
              placeholder="https://instagram.com/…"
            />
          </Field>
          <Field label="Twitter / X" htmlFor="set-tw">
            <Input
              id="set-tw"
              value={form.twitter}
              onChange={(e) => set("twitter", e.target.value)}
              placeholder="https://x.com/…"
            />
          </Field>
          <Field label="LinkedIn" htmlFor="set-li">
            <Input
              id="set-li"
              value={form.linkedin}
              onChange={(e) => set("linkedin", e.target.value)}
              placeholder="https://linkedin.com/…"
            />
          </Field>
          <Field label="YouTube" htmlFor="set-yt">
            <Input
              id="set-yt"
              value={form.youtube}
              onChange={(e) => set("youtube", e.target.value)}
              placeholder="https://youtube.com/…"
            />
          </Field>
        </div>
      </section>

      <section className="card p-5">
        <Checkbox
          label="Enable maintenance mode"
          checked={form.maintenanceMode}
          onChange={(e) => set("maintenanceMode", e.target.checked)}
        />
        <p className="mt-2 text-xs text-navy-400">
          When enabled, storefront visitors see a maintenance notice while staff
          retain access to the admin console.
        </p>
      </section>

      <div className="flex justify-end">
        <Button type="submit" variant="primary" loading={saving}>
          <Save className="h-4 w-4" /> Save settings
        </Button>
      </div>
    </form>
  );
}
