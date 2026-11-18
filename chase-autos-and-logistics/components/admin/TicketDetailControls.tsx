"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Send } from "lucide-react";
import { apiFetch } from "@/lib/client";
import { useToast } from "@/components/providers/ToastProvider";
import { Button } from "@/components/ui/Button";
import { Field, Select, Textarea } from "@/components/ui/Form";
import {
  STATUS_LABELS,
  TICKET_PRIORITIES,
  TICKET_STATUSES,
} from "@/lib/constants";
import type { TicketDTO } from "@/components/admin/types";

const PRIORITY_LABELS: Record<string, string> = {
  low: "Low",
  medium: "Medium",
  high: "High",
  urgent: "Urgent",
};

export function TicketDetailControls({ ticket }: { ticket: TicketDTO }) {
  const router = useRouter();
  const { success, error: toastError } = useToast();
  const [status, setStatus] = useState(ticket.status);
  const [priority, setPriority] = useState(ticket.priority);
  const [reply, setReply] = useState("");
  const [saving, setSaving] = useState(false);

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    if (!reply.trim() && status === ticket.status && priority === ticket.priority) {
      toastError("Write a reply or change the status/priority first.");
      return;
    }
    setSaving(true);
    try {
      await apiFetch("/api/admin/tickets", {
        method: "PATCH",
        body: JSON.stringify({
          id: ticket._id,
          status,
          priority,
          reply: reply.trim() || undefined,
        }),
      });
      success("Ticket updated.");
      setReply("");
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
        Respond
      </h2>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <Field label="Status" htmlFor="tk-status">
          <Select
            id="tk-status"
            value={status}
            onChange={(e) => setStatus(e.target.value)}
          >
            {TICKET_STATUSES.map((value) => (
              <option key={value} value={value}>
                {STATUS_LABELS[value] ?? value}
              </option>
            ))}
          </Select>
        </Field>
        <Field label="Priority" htmlFor="tk-priority">
          <Select
            id="tk-priority"
            value={priority}
            onChange={(e) => setPriority(e.target.value)}
          >
            {TICKET_PRIORITIES.map((value) => (
              <option key={value} value={value}>
                {PRIORITY_LABELS[value] ?? value}
              </option>
            ))}
          </Select>
        </Field>
      </div>
      <Field label="Reply" htmlFor="tk-reply">
        <Textarea
          id="tk-reply"
          value={reply}
          onChange={(e) => setReply(e.target.value)}
          placeholder="Type your response to the customer…"
        />
      </Field>
      <p className="text-xs text-navy-400">
        Sending a reply notifies the customer and sets the status to
        &quot;Awaiting Customer&quot; unless you choose otherwise.
      </p>
      <div className="flex justify-end">
        <Button type="submit" variant="primary" loading={saving}>
          <Send className="h-4 w-4" /> Send reply
        </Button>
      </div>
    </form>
  );
}
