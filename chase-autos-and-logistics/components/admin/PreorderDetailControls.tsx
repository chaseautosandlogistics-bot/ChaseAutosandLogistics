"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Save } from "lucide-react";
import { apiFetch } from "@/lib/client";
import { useToast } from "@/components/providers/ToastProvider";
import { Button } from "@/components/ui/Button";
import { Checkbox, Field, Input, Select, Textarea } from "@/components/ui/Form";
import { PREORDER_STATUSES, STATUS_LABELS } from "@/lib/constants";
import type { PreorderDTO } from "@/components/admin/types";

function toDateInput(value?: string) {
  if (!value) return "";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  return date.toISOString().slice(0, 10);
}

export function PreorderDetailControls({ preorder }: { preorder: PreorderDTO }) {
  const router = useRouter();
  const { success, error: toastError } = useToast();
  const [status, setStatus] = useState(preorder.status);
  const [estimatedDelivery, setEstimatedDelivery] = useState(
    preorder.estimatedDelivery ?? ""
  );
  const [expectedArrival, setExpectedArrival] = useState(
    toDateInput(preorder.expectedArrival)
  );
  const [adminNotes, setAdminNotes] = useState(preorder.adminNotes ?? "");
  const [cancellationRequested, setCancellationRequested] = useState(
    preorder.cancellationRequested
  );
  const [saving, setSaving] = useState(false);

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    setSaving(true);
    try {
      await apiFetch(`/api/admin/preorders/${preorder._id}`, {
        method: "PATCH",
        body: JSON.stringify({
          status,
          estimatedDelivery,
          expectedArrival: expectedArrival || undefined,
          adminNotes,
          cancellationRequested,
        }),
      });
      success("Preorder updated.");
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
        Manage preorder
      </h2>
      <Field label="Status" htmlFor="preorder-status">
        <Select
          id="preorder-status"
          value={status}
          onChange={(e) => setStatus(e.target.value)}
        >
          {PREORDER_STATUSES.map((value) => (
            <option key={value} value={value}>
              {STATUS_LABELS[value] ?? value}
            </option>
          ))}
        </Select>
      </Field>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <Field label="Estimated delivery" htmlFor="preorder-est">
          <Input
            id="preorder-est"
            value={estimatedDelivery}
            onChange={(e) => setEstimatedDelivery(e.target.value)}
            placeholder="e.g. 6–8 weeks"
          />
        </Field>
        <Field label="Expected arrival date" htmlFor="preorder-arrival">
          <Input
            id="preorder-arrival"
            type="date"
            value={expectedArrival}
            onChange={(e) => setExpectedArrival(e.target.value)}
          />
        </Field>
      </div>
      <Field label="Admin notes" htmlFor="preorder-notes">
        <Textarea
          id="preorder-notes"
          value={adminNotes}
          onChange={(e) => setAdminNotes(e.target.value)}
          className="min-h-[90px]"
        />
      </Field>
      <Checkbox
        label="Cancellation requested"
        checked={cancellationRequested}
        onChange={(e) => setCancellationRequested(e.target.checked)}
      />
      <div className="flex justify-end">
        <Button type="submit" variant="primary" loading={saving}>
          <Save className="h-4 w-4" /> Save changes
        </Button>
      </div>
    </form>
  );
}
