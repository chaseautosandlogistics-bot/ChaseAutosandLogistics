"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Save } from "lucide-react";
import { apiFetch } from "@/lib/client";
import { useToast } from "@/components/providers/ToastProvider";
import { Button } from "@/components/ui/Button";
import { Field, Input, Select, Textarea } from "@/components/ui/Form";
import { ORDER_STATUSES, PAYMENT_STATUSES, STATUS_LABELS } from "@/lib/constants";
import type { OrderDTO } from "@/components/admin/types";

export function OrderDetailControls({ order }: { order: OrderDTO }) {
  const router = useRouter();
  const { success, error: toastError } = useToast();
  const [status, setStatus] = useState(order.status);
  const [paymentStatus, setPaymentStatus] = useState(order.paymentStatus);
  const [adminNotes, setAdminNotes] = useState(order.adminNotes ?? "");
  const [trackingNumber, setTrackingNumber] = useState(order.trackingNumber ?? "");
  const [carrier, setCarrier] = useState(order.carrier ?? "");
  const [saving, setSaving] = useState(false);

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    setSaving(true);
    try {
      await apiFetch(`/api/admin/orders/${order._id}`, {
        method: "PATCH",
        body: JSON.stringify({
          status,
          paymentStatus,
          adminNotes,
          trackingNumber,
          carrier,
        }),
      });
      success("Order updated.");
      router.refresh();
    } catch (err) {
      toastError(err instanceof Error ? err.message : "Update failed.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={submit} className="card space-y-4 p-5">
      <h2 className="font-display text-base font-bold text-navy-900">
        Manage order
      </h2>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <Field label="Order status" htmlFor="order-status">
          <Select
            id="order-status"
            value={status}
            onChange={(e) => setStatus(e.target.value)}
          >
            {ORDER_STATUSES.map((value) => (
              <option key={value} value={value}>
                {STATUS_LABELS[value] ?? value}
              </option>
            ))}
          </Select>
        </Field>
        <Field label="Payment status" htmlFor="order-payment-status">
          <Select
            id="order-payment-status"
            value={paymentStatus}
            onChange={(e) => setPaymentStatus(e.target.value)}
          >
            {PAYMENT_STATUSES.map((value) => (
              <option key={value} value={value}>
                {STATUS_LABELS[value] ?? value}
              </option>
            ))}
          </Select>
        </Field>
        <Field label="Carrier" htmlFor="order-carrier">
          <Input
            id="order-carrier"
            value={carrier}
            onChange={(e) => setCarrier(e.target.value)}
            placeholder="e.g. DHL"
          />
        </Field>
        <Field label="Tracking number" htmlFor="order-tracking">
          <Input
            id="order-tracking"
            value={trackingNumber}
            onChange={(e) => setTrackingNumber(e.target.value)}
            placeholder="Tracking reference"
          />
        </Field>
      </div>
      <Field label="Admin notes" htmlFor="order-notes">
        <Textarea
          id="order-notes"
          value={adminNotes}
          onChange={(e) => setAdminNotes(e.target.value)}
          placeholder="Internal notes visible only to staff."
          className="min-h-[90px]"
        />
      </Field>
      <div className="flex justify-end">
        <Button type="submit" variant="primary" loading={saving}>
          <Save className="h-4 w-4" /> Save changes
        </Button>
      </div>
    </form>
  );
}
