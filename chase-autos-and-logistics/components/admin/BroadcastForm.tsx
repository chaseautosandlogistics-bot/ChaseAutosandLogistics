"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Megaphone, Send } from "lucide-react";
import { apiFetch } from "@/lib/client";
import { useToast } from "@/components/providers/ToastProvider";
import { Button } from "@/components/ui/Button";
import { Field, Input, Select, Textarea } from "@/components/ui/Form";

const TYPES = [
  { value: "system", label: "System" },
  { value: "order", label: "Order" },
  { value: "preorder", label: "Preorder" },
  { value: "payment", label: "Payment" },
  { value: "ticket", label: "Support" },
  { value: "shipment", label: "Shipment" },
];

const emptyForm = {
  title: "",
  message: "",
  audience: "customers" as "customers" | "staff",
  type: "system",
};

export function BroadcastForm() {
  const router = useRouter();
  const { success, error: toastError } = useToast();
  const [form, setForm] = useState(emptyForm);
  const [sending, setSending] = useState(false);

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    if (!form.title.trim() || !form.message.trim()) {
      toastError("A title and message are required.");
      return;
    }
    setSending(true);
    try {
      await apiFetch("/api/admin/notifications", {
        method: "POST",
        body: JSON.stringify({
          title: form.title.trim(),
          message: form.message.trim(),
          audience: form.audience,
          type: form.type,
        }),
      });
      success("Broadcast sent.");
      setForm(emptyForm);
      router.refresh();
    } catch (err) {
      toastError(err instanceof Error ? err.message : "Could not send broadcast.");
    } finally {
      setSending(false);
    }
  }

  return (
    <form onSubmit={submit} className="card space-y-4 p-5">
      <h2 className="flex items-center gap-2 font-display text-base font-bold text-navy-900">
        <Megaphone className="h-4 w-4 text-brand-red" /> Send a broadcast
      </h2>
      <Field label="Title" htmlFor="nt-title">
        <Input
          id="nt-title"
          value={form.title}
          onChange={(e) => setForm((p) => ({ ...p, title: e.target.value }))}
          placeholder="e.g. New arrivals just landed"
          required
        />
      </Field>
      <Field label="Message" htmlFor="nt-message">
        <Textarea
          id="nt-message"
          value={form.message}
          onChange={(e) => setForm((p) => ({ ...p, message: e.target.value }))}
          placeholder="Write the notification body…"
          required
        />
      </Field>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <Field label="Audience" htmlFor="nt-audience">
          <Select
            id="nt-audience"
            value={form.audience}
            onChange={(e) =>
              setForm((p) => ({
                ...p,
                audience: e.target.value as typeof form.audience,
              }))
            }
          >
            <option value="customers">All customers</option>
            <option value="staff">All staff</option>
          </Select>
        </Field>
        <Field label="Type" htmlFor="nt-type">
          <Select
            id="nt-type"
            value={form.type}
            onChange={(e) => setForm((p) => ({ ...p, type: e.target.value }))}
          >
            {TYPES.map((type) => (
              <option key={type.value} value={type.value}>
                {type.label}
              </option>
            ))}
          </Select>
        </Field>
      </div>
      <div className="flex justify-end">
        <Button type="submit" variant="primary" loading={sending}>
          <Send className="h-4 w-4" /> Send broadcast
        </Button>
      </div>
    </form>
  );
}
