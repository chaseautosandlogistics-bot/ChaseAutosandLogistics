"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { CheckCircle2, RefreshCw, XCircle } from "lucide-react";
import { Spinner } from "@/components/ui/Feedback";
import { apiFetch } from "@/lib/client";

interface VerifyResult {
  reference: string;
  status: string;
  purpose: string;
  order?: string;
  preorder?: string;
  alreadyProcessed: boolean;
}

type Phase = "verifying" | "success" | "failed";

export function PaymentCallback() {
  const searchParams = useSearchParams();
  const reference = searchParams.get("reference");
  const [phase, setPhase] = useState<Phase>("verifying");
  const [message, setMessage] = useState("");

  useEffect(() => {
    if (!reference) {
      setPhase("failed");
      setMessage("No payment reference was provided.");
      return;
    }

    let active = true;
    (async () => {
      try {
        const result = await apiFetch<VerifyResult>(
          `/api/payments/verify?reference=${encodeURIComponent(reference)}`
        );
        if (!active) return;
        if (result.status === "success") {
          setPhase("success");
        } else {
          setPhase("failed");
          setMessage("Your payment was not completed.");
        }
      } catch (error) {
        if (!active) return;
        setPhase("failed");
        setMessage((error as Error).message);
      }
    })();

    return () => {
      active = false;
    };
  }, [reference]);

  if (phase === "verifying") {
    return (
      <div className="card flex flex-col items-center px-6 py-16 text-center">
        <Spinner className="h-8 w-8 text-brand-red" />
        <h1 className="mt-5 font-display text-xl font-bold text-navy-900">
          Verifying your payment
        </h1>
        <p className="mt-2 max-w-sm text-sm text-navy-500">
          Please hold on while we confirm your transaction. This usually takes a
          few seconds.
        </p>
      </div>
    );
  }

  if (phase === "success") {
    return (
      <div className="card flex flex-col items-center px-6 py-16 text-center">
        <span className="flex h-16 w-16 items-center justify-center rounded-full bg-emerald-100">
          <CheckCircle2 className="h-8 w-8 text-emerald-600" />
        </span>
        <h1 className="mt-5 font-display text-2xl font-bold text-navy-900">
          Payment successful
        </h1>
        <p className="mt-2 max-w-sm text-sm text-navy-500">
          Thank you. Your payment has been confirmed and your order is being
          processed.
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Link href="/dashboard/orders" className="btn-navy">
            View my orders
          </Link>
          <Link href="/dashboard/preorders" className="btn-outline">
            View my preorders
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="card flex flex-col items-center px-6 py-16 text-center">
      <span className="flex h-16 w-16 items-center justify-center rounded-full bg-red-100">
        <XCircle className="h-8 w-8 text-brand-red" />
      </span>
      <h1 className="mt-5 font-display text-2xl font-bold text-navy-900">
        Payment not completed
      </h1>
      <p className="mt-2 max-w-md text-sm text-navy-500">
        {message || "We couldn't verify this payment. No charge was confirmed."}
      </p>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <Link href="/dashboard/orders" className="btn-navy">
          <RefreshCw className="h-4 w-4" /> Go to my orders
        </Link>
        <Link href="/dashboard/preorders" className="btn-outline">
          Go to my preorders
        </Link>
      </div>
    </div>
  );
}
