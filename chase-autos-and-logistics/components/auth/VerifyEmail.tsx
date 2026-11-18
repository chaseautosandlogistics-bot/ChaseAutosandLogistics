"use client";

import { useEffect, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { CheckCircle2, MailWarning, ShieldQuestion } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Spinner } from "@/components/ui/Feedback";
import { apiFetch } from "@/lib/client";

type Status = "loading" | "success" | "error" | "missing";

export function VerifyEmail() {
  const searchParams = useSearchParams();
  const token = searchParams.get("token") ?? "";

  const [status, setStatus] = useState<Status>(token ? "loading" : "missing");
  const [message, setMessage] = useState("");
  const startedRef = useRef(false);

  useEffect(() => {
    if (!token || startedRef.current) return;
    startedRef.current = true;

    let active = true;

    async function verify() {
      try {
        await apiFetch("/api/auth/verify-email", {
          method: "POST",
          body: JSON.stringify({ token }),
        });
        if (!active) return;
        setStatus("success");
      } catch (error) {
        if (!active) return;
        setStatus("error");
        setMessage((error as Error).message);
      }
    }

    verify();
    return () => {
      active = false;
    };
  }, [token]);

  if (status === "loading") {
    return (
      <div className="flex flex-col items-center py-6 text-center">
        <Spinner className="h-8 w-8 text-navy-400" />
        <p className="mt-4 text-sm font-medium text-navy-600">
          Verifying your email address…
        </p>
      </div>
    );
  }

  if (status === "success") {
    return (
      <div className="text-center">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-emerald-50">
          <CheckCircle2 className="h-7 w-7 text-emerald-600" />
        </div>
        <h2 className="mt-5 font-display text-xl font-bold text-navy-900">
          Email verified
        </h2>
        <p className="mt-2 text-sm leading-relaxed text-navy-500">
          Your email address has been confirmed. You can now sign in to your
          account.
        </p>
        <div className="mt-6 grid gap-3">
          <Button href="/login" className="w-full" size="lg">
            Sign in
          </Button>
          <Button href="/cars" variant="outline" className="w-full" size="lg">
            Browse inventory
          </Button>
        </div>
      </div>
    );
  }

  if (status === "missing") {
    return (
      <div className="text-center">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-amber-50">
          <ShieldQuestion className="h-7 w-7 text-amber-600" />
        </div>
        <h2 className="mt-5 font-display text-xl font-bold text-navy-900">
          Verification link is incomplete
        </h2>
        <p className="mt-2 text-sm leading-relaxed text-navy-500">
          We couldn&apos;t find a verification token in this link. Please open
          the exact link from your verification email, or sign in to request a
          new one.
        </p>
        <div className="mt-6 grid gap-3">
          <Button href="/login" className="w-full" size="lg">
            Go to sign in
          </Button>
          <Button href="/register" variant="outline" className="w-full" size="lg">
            Create an account
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="text-center">
      <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-red-50">
        <MailWarning className="h-7 w-7 text-brand-red" />
      </div>
      <h2 className="mt-5 font-display text-xl font-bold text-navy-900">
        Verification failed
      </h2>
      <p className="mt-2 text-sm leading-relaxed text-navy-500">
        {message ||
          "This verification link is invalid or has already been used."}
      </p>
      <div className="mt-6 grid gap-3">
        <Button href="/login" className="w-full" size="lg">
          Go to sign in
        </Button>
        <Button href="/register" variant="outline" className="w-full" size="lg">
          Create an account
        </Button>
      </div>
      <p className="mt-4 text-xs text-navy-400">
        Need help?{" "}
        <Link href="/support" className="font-medium text-navy-600 hover:text-brand-red">
          Contact support
        </Link>
      </p>
    </div>
  );
}
