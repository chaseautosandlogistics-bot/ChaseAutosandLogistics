"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Plus } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";
import { Field, Input, Select, Textarea } from "@/components/ui/Form";
import { useToast } from "@/components/providers/ToastProvider";
import { apiFetch } from "@/lib/client";
import { TICKET_PRIORITIES } from "@/lib/constants";

const CATEGORIES = [
  "General",
  "Order",
  "Payment",
  "Delivery",
  "Preorder",
  "Product enquiry",
  "Other",
];

export function NewTicketForm() {
  const [open, setOpen] = useState(false);
  const [subject, setSubject] = useState("");
  const [category, setCategory] = useState("General");
  const [priority, setPriority] = useState<string>("medium");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const toast = useToast();
  const router = useRouter();

  function reset() {
    setSubject("");
    setCategory("General");
    setPriority("medium");
    setMessage("");
  }

  async function submit() {
    if (subject.trim().length < 4) {
      toast.error("Please enter a subject of at least 4 characters.");
      return;
    }
    if (message.trim().length < 10) {
      toast.error("Please describe your issue in at least 10 characters.");
      return;
    }

    setLoading(true);
    try {
      await apiFetch("/api/tickets", {
        method: "POST",
        body: JSON.stringify({
          subject: subject.trim(),
          category,
          priority,
          message: message.trim(),
        }),
      });
      toast.success("Support ticket created.");
      setOpen(false);
      reset();
      router.refresh();
    } catch (error) {
      toast.error((error as Error).message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <>
      <Button onClick={() => setOpen(true)}>
        <Plus className="h-4 w-4" /> New ticket
      </Button>

      <Modal
        open={open}
        onClose={() => setOpen(false)}
        title="Open a support ticket"
        description="Tell us how we can help and our team will get back to you."
        footer={
          <>
            <button
              type="button"
              className="btn-outline"
              onClick={() => setOpen(false)}
            >
              Cancel
            </button>
            <Button onClick={submit} loading={loading}>
              Submit ticket
            </Button>
          </>
        }
      >
        <div className="space-y-4">
          <Field label="Subject" htmlFor="ticket-subject">
            <Input
              id="ticket-subject"
              value={subject}
              onChange={(event) => setSubject(event.target.value)}
              placeholder="Briefly summarise your issue"
            />
          </Field>

          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Category" htmlFor="ticket-category">
              <Select
                id="ticket-category"
                value={category}
                onChange={(event) => setCategory(event.target.value)}
              >
                {CATEGORIES.map((item) => (
                  <option key={item} value={item}>
                    {item}
                  </option>
                ))}
              </Select>
            </Field>
            <Field label="Priority" htmlFor="ticket-priority">
              <Select
                id="ticket-priority"
                value={priority}
                onChange={(event) => setPriority(event.target.value)}
              >
                {TICKET_PRIORITIES.map((item) => (
                  <option key={item} value={item} className="capitalize">
                    {item.charAt(0).toUpperCase() + item.slice(1)}
                  </option>
                ))}
              </Select>
            </Field>
          </div>

          <Field label="Message" htmlFor="ticket-message">
            <Textarea
              id="ticket-message"
              value={message}
              onChange={(event) => setMessage(event.target.value)}
              placeholder="Describe your issue in detail..."
            />
          </Field>
        </div>
      </Modal>
    </>
  );
}
