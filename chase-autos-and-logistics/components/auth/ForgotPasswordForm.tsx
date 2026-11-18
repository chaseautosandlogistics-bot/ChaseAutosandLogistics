"use client";

import { useState } from "react";
import Link from "next/link";
import { MailCheck } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Field, Input } from "@/components/ui/Form";
import { useToast } from "@/components/providers/ToastProvider";
import { apiFetch } from "@/lib/client";

export function ForgotPasswordForm() {
  const toast = useToast();
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    try {
      await apiFetch("/api/auth/forgot-password", {
        method: "POST",
        body: JSON.stringify({ email }),
      });
      setSent(true);
      toast.success("Reset instructions sent.");
    } catch (error) {
      toast.error((error as Error).message);
    } finally {
      setLoading(false);
    }
  }

  if (sent) {
    return (
      <div className="text-center">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-emerald-50">
          <MailCheck className="h-7 w-7 text-emerald-600" />
        </div>
        <h2 className="mt-5 font-display text-xl font-bold text-navy-900">
          Check your inbox
        </h2>
        <p className="mt-2 text-sm leading-relaxed text-navy-500">
          If an account exists for{" "}
          <span className="font-medium text-navy-800">{email}</span>, a reset
          link has been sent. Follow the link to choose a new password.
        </p>
        <div className="mt-6">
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
        label="Email address"
        htmlFor="forgot-email"
        hint="We'll email you a secure link to reset your password."
      >
        <Input
          id="forgot-email"
          name="email"
          type="email"
          autoComplete="email"
          placeholder="you@example.com"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
        />
      </Field>

      <Button type="submit" loading={loading} className="w-full" size="lg">
        {loading ? "Sending…" : "Send reset link"}
      </Button>

      <p className="text-center text-sm text-navy-500">
        Remembered your password?{" "}
        <Link
          href="/login"
          className="font-medium text-brand-red transition hover:text-brand-redDark"
        >
          Sign in
        </Link>
      </p>
    </form>
  );
}
