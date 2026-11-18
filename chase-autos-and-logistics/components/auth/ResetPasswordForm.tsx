"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { KeyRound } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Field, Input } from "@/components/ui/Form";
import { useToast } from "@/components/providers/ToastProvider";
import { apiFetch } from "@/lib/client";
import { resetPasswordSchema } from "@/lib/validators";

interface ResetFields {
  password: string;
  confirmPassword: string;
}

type ResetErrors = Partial<Record<keyof ResetFields, string>>;

export function ResetPasswordForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const toast = useToast();

  const token = searchParams.get("token") ?? "";

  const [form, setForm] = useState<ResetFields>({
    password: "",
    confirmPassword: "",
  });
  const [errors, setErrors] = useState<ResetErrors>({});
  const [loading, setLoading] = useState(false);

  function update(key: keyof ResetFields, value: string) {
    setForm((prev) => {
      const next = { ...prev };
      next[key] = value;
      return next;
    });
    setErrors((prev) => {
      const next = { ...prev };
      next[key] = undefined;
      return next;
    });
  }

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const parsed = resetPasswordSchema.safeParse({ token, ...form });
    if (!parsed.success) {
      const next: ResetErrors = {};
      for (const issue of parsed.error.issues) {
        const key = issue.path[0] as keyof ResetFields | undefined;
        if (key && !next[key]) next[key] = issue.message;
      }
      setErrors(next);
      return;
    }

    setLoading(true);
    try {
      await apiFetch("/api/auth/reset-password", {
        method: "POST",
        body: JSON.stringify({
          token,
          password: form.password,
          confirmPassword: form.confirmPassword,
        }),
      });
      toast.success("Password updated. Please sign in.");
      router.push("/login");
      router.refresh();
    } catch (error) {
      toast.error((error as Error).message);
    } finally {
      setLoading(false);
    }
  }

  if (!token) {
    return (
      <div className="text-center">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-amber-50">
          <KeyRound className="h-7 w-7 text-amber-600" />
        </div>
        <h2 className="mt-5 font-display text-xl font-bold text-navy-900">
          Reset link is missing
        </h2>
        <p className="mt-2 text-sm leading-relaxed text-navy-500">
          This page needs a valid reset token. Request a fresh link and try
          again — reset links expire after one hour.
        </p>
        <div className="mt-6 grid gap-3">
          <Button href="/forgot-password" className="w-full" size="lg">
            Request a new link
          </Button>
          <Button href="/login" variant="outline" className="w-full" size="lg">
            Back to sign in
          </Button>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} className="space-y-5" noValidate>
      <Field
        label="New password"
        htmlFor="reset-password"
        error={errors.password}
        hint="At least 8 characters, including a letter and a number."
      >
        <Input
          id="reset-password"
          name="password"
          type="password"
          autoComplete="new-password"
          placeholder="Enter a new password"
          value={form.password}
          onChange={(e) => update("password", e.target.value)}
          required
        />
      </Field>

      <Field
        label="Confirm new password"
        htmlFor="reset-confirm"
        error={errors.confirmPassword}
      >
        <Input
          id="reset-confirm"
          name="confirmPassword"
          type="password"
          autoComplete="new-password"
          placeholder="Re-enter your new password"
          value={form.confirmPassword}
          onChange={(e) => update("confirmPassword", e.target.value)}
          required
        />
      </Field>

      <Button type="submit" loading={loading} className="w-full" size="lg">
        {loading ? "Updating…" : "Update password"}
      </Button>

      <p className="text-center text-sm text-navy-500">
        <Link
          href="/login"
          className="font-medium text-brand-red transition hover:text-brand-redDark"
        >
          Back to sign in
        </Link>
      </p>
    </form>
  );
}
