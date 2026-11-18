"use client";

import { useState } from "react";
import { Button } from "@/components/ui/Button";
import { useToast } from "@/components/providers/ToastProvider";
import { apiFetch } from "@/lib/client";

interface PayButtonProps {
  purpose: "order" | "preorder";
  orderId?: string;
  preorderId?: string;
  kind?: "deposit" | "balance";
  label?: string;
  variant?: "primary" | "navy" | "outline";
  size?: "sm" | "md" | "lg";
  className?: string;
}

/**
 * Initialises a Paystack transaction and redirects the browser to the
 * authorization URL returned by the server.
 */
export function PayButton({
  purpose,
  orderId,
  preorderId,
  kind,
  label = "Pay now",
  variant = "primary",
  size = "md",
  className,
}: PayButtonProps) {
  const [loading, setLoading] = useState(false);
  const toast = useToast();

  async function handleClick() {
    setLoading(true);
    try {
      const result = await apiFetch<{ authorizationUrl: string }>(
        "/api/payments/initialize",
        {
          method: "POST",
          body: JSON.stringify({ purpose, orderId, preorderId, kind }),
        }
      );

      if (!result.authorizationUrl) {
        throw new Error("Unable to start payment. Please try again.");
      }
      window.location.href = result.authorizationUrl;
    } catch (error) {
      toast.error((error as Error).message);
      setLoading(false);
    }
  }

  return (
    <Button
      onClick={handleClick}
      loading={loading}
      variant={variant}
      size={size}
      className={className}
    >
      {label}
    </Button>
  );
}
