"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { BadgeCheck, BadgeAlert } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Field, Input } from "@/components/ui/Form";
import { useToast } from "@/components/providers/ToastProvider";
import { apiFetch } from "@/lib/client";

export interface ProfileData {
  fullName: string;
  email: string;
  phone: string;
  avatar?: string;
  emailVerified: boolean;
}

export function ProfileForm({ initial }: { initial: ProfileData }) {
  const [fullName, setFullName] = useState(initial.fullName);
  const [email, setEmail] = useState(initial.email);
  const [phone, setPhone] = useState(initial.phone);
  const [avatar, setAvatar] = useState(initial.avatar ?? "");
  const [loading, setLoading] = useState(false);
  const toast = useToast();
  const router = useRouter();

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    try {
      await apiFetch("/api/profile", {
        method: "PATCH",
        body: JSON.stringify({ fullName, email, phone, avatar }),
      });
      toast.success("Profile updated.");
      router.refresh();
    } catch (error) {
      toast.error((error as Error).message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <section className="card p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="font-display text-lg font-bold text-navy-900">
          Profile details
        </h2>
        {initial.emailVerified ? (
          <span className="badge gap-1.5 bg-emerald-100 text-emerald-700">
            <BadgeCheck className="h-3.5 w-3.5" /> Email verified
          </span>
        ) : (
          <span className="badge gap-1.5 bg-amber-100 text-amber-700">
            <BadgeAlert className="h-3.5 w-3.5" /> Email not verified
          </span>
        )}
      </div>

      <form onSubmit={submit} className="mt-5 grid gap-4 sm:grid-cols-2">
        <Field label="Full name" htmlFor="profile-name" className="sm:col-span-2">
          <Input
            id="profile-name"
            value={fullName}
            onChange={(event) => setFullName(event.target.value)}
            required
          />
        </Field>
        <Field label="Email address" htmlFor="profile-email">
          <Input
            id="profile-email"
            type="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            required
          />
        </Field>
        <Field label="Phone number" htmlFor="profile-phone">
          <Input
            id="profile-phone"
            value={phone}
            onChange={(event) => setPhone(event.target.value)}
            required
          />
        </Field>
        <Field
          label="Avatar image URL (optional)"
          htmlFor="profile-avatar"
          className="sm:col-span-2"
        >
          <Input
            id="profile-avatar"
            value={avatar}
            onChange={(event) => setAvatar(event.target.value)}
            placeholder="https://..."
          />
        </Field>
        <div className="sm:col-span-2">
          <Button type="submit" loading={loading}>
            Save changes
          </Button>
        </div>
      </form>
    </section>
  );
}
