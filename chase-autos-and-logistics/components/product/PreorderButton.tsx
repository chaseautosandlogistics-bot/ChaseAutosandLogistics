"use client";

import { useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { Zap } from "lucide-react";
import { Modal } from "@/components/ui/Modal";
import { Field, Input, Textarea } from "@/components/ui/Form";
import { useToast } from "@/components/providers/ToastProvider";
import { apiFetch } from "@/lib/client";
import { formatNaira } from "@/lib/utils";
import type { ProductType } from "@/lib/constants";

interface PreorderResponse {
  id: string;
  reference: string;
  depositAmount: number;
  totalPrice: number;
}

interface InitializeResponse {
  authorizationUrl?: string;
  reference?: string;
}

export function PreorderButton({
  productType,
  productId,
  productName,
  effectivePrice,
  depositPercent,
  className,
}: {
  productType: ProductType;
  productId: string;
  productName: string;
  effectivePrice: number;
  depositPercent: number;
  className?: string;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const toast = useToast();

  const [open, setOpen] = useState(false);
  const [quantity, setQuantity] = useState(1);
  const [notes, setNotes] = useState("");
  const [loading, setLoading] = useState(false);

  const percent = depositPercent > 0 ? depositPercent : 30;
  const depositAmount = Math.round((effectivePrice * quantity * percent) / 100);

  async function submit() {
    setLoading(true);
    try {
      const preorder = await apiFetch<PreorderResponse>("/api/preorders", {
        method: "POST",
        body: JSON.stringify({
          productType,
          productId,
          quantity,
          notes: notes.trim() || undefined,
        }),
      });

      const payment = await apiFetch<InitializeResponse>(
        "/api/payments/initialize",
        {
          method: "POST",
          body: JSON.stringify({
            purpose: "preorder",
            preorderId: preorder.id,
            kind: "deposit",
          }),
        }
      );

      toast.success(
        `Preorder ${preorder.reference} created. Deposit: ${formatNaira(
          preorder.depositAmount
        )}.`
      );
      setOpen(false);

      if (payment.authorizationUrl) {
        window.location.href = payment.authorizationUrl;
        return;
      }
      router.push(`/dashboard/preorders/${preorder.id}`);
    } catch (error) {
      const message = (error as Error).message;
      if (message.toLowerCase().includes("authentication")) {
        router.push(`/login?redirect=${encodeURIComponent(pathname)}`);
        return;
      }
      toast.error(message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className={className ?? "btn-navy w-full"}
      >
        <Zap className="h-4 w-4" /> Preorder now
      </button>

      <Modal
        open={open}
        onClose={() => setOpen(false)}
        title="Reserve this item"
        description={`Preorder ${productName} with a refundable deposit.`}
        footer={
          <>
            <button
              type="button"
              className="btn-outline"
              onClick={() => setOpen(false)}
            >
              Cancel
            </button>
            <button
              type="button"
              className="btn-primary"
              onClick={submit}
              disabled={loading}
            >
              {loading ? (
                <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/60 border-t-transparent" />
              ) : (
                <Zap className="h-4 w-4" />
              )}
              Pay deposit
            </button>
          </>
        }
      >
        <div className="space-y-5">
          <Field label="Quantity" htmlFor="preorder-quantity">
            <Input
              id="preorder-quantity"
              type="number"
              min={1}
              max={10}
              value={quantity}
              onChange={(event) =>
                setQuantity(
                  Math.min(10, Math.max(1, Number(event.target.value) || 1))
                )
              }
            />
          </Field>

          <Field
            label="Notes (optional)"
            htmlFor="preorder-notes"
            hint="Add colour, delivery or specification preferences."
          >
            <Textarea
              id="preorder-notes"
              value={notes}
              onChange={(event) => setNotes(event.target.value)}
              placeholder="Any special requests for this preorder…"
            />
          </Field>

          <div className="rounded-xl bg-navy-50 p-4 text-sm">
            <div className="flex items-center justify-between">
              <span className="text-navy-500">Unit price</span>
              <span className="font-semibold text-navy-900">
                {formatNaira(effectivePrice)}
              </span>
            </div>
            <div className="mt-2 flex items-center justify-between">
              <span className="text-navy-500">Quantity</span>
              <span className="font-semibold text-navy-900">{quantity}</span>
            </div>
            <div className="mt-3 flex items-center justify-between border-t border-navy-200 pt-3">
              <span className="font-medium text-navy-700">
                Deposit required ({percent}%)
              </span>
              <span className="font-display text-lg font-bold text-brand-red">
                {formatNaira(depositAmount)}
              </span>
            </div>
          </div>
        </div>
      </Modal>
    </>
  );
}
