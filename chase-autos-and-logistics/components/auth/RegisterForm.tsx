"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/Button";
import { Field, Input } from "@/components/ui/Form";
import { useToast } from "@/components/providers/ToastProvider";
import { apiFetch } from "@/lib/client";
import { registerSchema } from "@/lib/validators";

interface RegisterFields {
  fullName: string;
  email: string;
  phone: string;
  password: string;
  confirmPassword: string;
}

type RegisterErrors = Partial<Record<keyof RegisterFields, string>>;

export function RegisterForm() {
  const router = useRouter();
  const toast = useToast();

  const [form, setForm] = useState<RegisterFields>({
    fullName: "",
    email: "",
    phone: "",
    password: "",
    confirmPassword: "",
  });
  const [errors, setErrors] = useState<RegisterErrors>({});
  const [loading, setLoading] = useState(false);

  function update(key: keyof RegisterFields, value: string) {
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

    const parsed = registerSchema.safeParse(form);
    if (!parsed.success) {
      const next: RegisterErrors = {};
      for (const issue of parsed.error.issues) {
        const key = issue.path[0] as keyof RegisterFields | undefined;
        if (key && !next[key]) next[key] = issue.message;
      }
      setErrors(next);
      return;
    }

    setLoading(true);
    try {
      await apiFetch("/api/auth/register", {
        method: "POST",
        body: JSON.stringify(parsed.data),
      });
      toast.success("Account created. Welcome to Chase Autos and Logistics!");
      router.push("/dashboard");
      router.refresh();
    } catch (error) {
      toast.error((error as Error).message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={onSubmit} className="space-y-5" noValidate>
      <Field label="Full name" htmlFor="register-name" error={errors.fullName}>
        <Input
          id="register-name"
          name="fullName"
          type="text"
          autoComplete="name"
          placeholder="e.g. Charles Okafor"
          value={form.fullName}
          onChange={(e) => update("fullName", e.target.value)}
          required
        />
      </Field>

      <Field label="Email address" htmlFor="register-email" error={errors.email}>
        <Input
          id="register-email"
          name="email"
          type="email"
          autoComplete="email"
          placeholder="you@example.com"
          value={form.email}
          onChange={(e) => update("email", e.target.value)}
          required
        />
      </Field>

      <Field label="Phone number" htmlFor="register-phone" error={errors.phone}>
        <Input
          id="register-phone"
          name="phone"
          type="tel"
          autoComplete="tel"
          placeholder="+234 800 000 0000"
          value={form.phone}
          onChange={(e) => update("phone", e.target.value)}
          required
        />
      </Field>

      <Field
        label="Password"
        htmlFor="register-password"
        error={errors.password}
        hint="At least 8 characters, including a letter and a number."
      >
        <Input
          id="register-password"
          name="password"
          type="password"
          autoComplete="new-password"
          placeholder="Create a strong password"
          value={form.password}
          onChange={(e) => update("password", e.target.value)}
          required
        />
      </Field>

      <Field
        label="Confirm password"
        htmlFor="register-confirm"
        error={errors.confirmPassword}
      >
        <Input
          id="register-confirm"
          name="confirmPassword"
          type="password"
          autoComplete="new-password"
          placeholder="Re-enter your password"
          value={form.confirmPassword}
          onChange={(e) => update("confirmPassword", e.target.value)}
          required
        />
      </Field>

      <Button type="submit" loading={loading} className="w-full" size="lg">
        {loading ? "Creating account…" : "Create account"}
      </Button>

      <p className="text-center text-xs leading-relaxed text-navy-400">
        By creating an account you agree to the Chase Autos and Logistics{" "}
        <Link href="/support" className="font-medium text-navy-600 hover:text-brand-red">
          Terms of Service
        </Link>{" "}
        and{" "}
        <Link href="/support" className="font-medium text-navy-600 hover:text-brand-red">
          Privacy Policy
        </Link>
        .
      </p>
    </form>
  );
}
