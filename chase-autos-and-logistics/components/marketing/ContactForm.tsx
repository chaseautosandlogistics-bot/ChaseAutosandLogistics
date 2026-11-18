"use client";

import { useState } from "react";
import { Send } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Field, Input, Textarea } from "@/components/ui/Form";
import { useToast } from "@/components/providers/ToastProvider";
import { apiFetch } from "@/lib/client";
import { contactSchema } from "@/lib/validators";

interface ContactFields {
  name: string;
  email: string;
  phone: string;
  subject: string;
  message: string;
}

type ContactErrors = Partial<Record<keyof ContactFields, string>>;

interface ContactResponse {
  received: boolean;
  reference: string;
}

const EMPTY: ContactFields = {
  name: "",
  email: "",
  phone: "",
  subject: "",
  message: "",
};

export function ContactForm() {
  const toast = useToast();
  const [form, setForm] = useState<ContactFields>(EMPTY);
  const [errors, setErrors] = useState<ContactErrors>({});
  const [loading, setLoading] = useState(false);
  const [reference, setReference] = useState<string | null>(null);

  function update(key: keyof ContactFields, value: string) {
    setForm((prev) => {
      const next = { ...prev };
      next[key] = value;
      return next;
    });
    setErrors((prev) => {
      const next = { ...prev };
      next[key] = undefined;
      return next;
    });
  }

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const parsed = contactSchema.safeParse(form);
    if (!parsed.success) {
      const next: ContactErrors = {};
      for (const issue of parsed.error.issues) {
        const key = issue.path[0] as keyof ContactFields | undefined;
        if (key && !next[key]) next[key] = issue.message;
      }
      setErrors(next);
      return;
    }

    setLoading(true);
    try {
      const data = await apiFetch<ContactResponse>("/api/contact", {
        method: "POST",
        body: JSON.stringify(parsed.data),
      });
      setReference(data.reference);
      setForm(EMPTY);
      toast.success("Message sent. Our team will be in touch shortly.");
    } catch (error) {
      toast.error((error as Error).message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={onSubmit} className="space-y-5" noValidate>
      {reference && (
        <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">
          Thanks! We received your message. Your reference is{" "}
          <span className="font-semibold">{reference}</span>.
        </div>
      )}

      <div className="grid gap-5 sm:grid-cols-2">
        <Field label="Full name" htmlFor="contact-name" error={errors.name}>
          <Input
            id="contact-name"
            name="name"
            type="text"
            autoComplete="name"
            placeholder="Your name"
            value={form.name}
            onChange={(e) => update("name", e.target.value)}
            required
          />
        </Field>

        <Field label="Email address" htmlFor="contact-email" error={errors.email}>
          <Input
            id="contact-email"
            name="email"
            type="email"
            autoComplete="email"
            placeholder="you@example.com"
            value={form.email}
            onChange={(e) => update("email", e.target.value)}
            required
          />
        </Field>
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <Field
          label="Phone number"
          htmlFor="contact-phone"
          error={errors.phone}
          hint="Optional"
        >
          <Input
            id="contact-phone"
            name="phone"
            type="tel"
            autoComplete="tel"
            placeholder="+234 800 000 0000"
            value={form.phone}
            onChange={(e) => update("phone", e.target.value)}
          />
        </Field>

        <Field label="Subject" htmlFor="contact-subject" error={errors.subject}>
          <Input
            id="contact-subject"
            name="subject"
            type="text"
            placeholder="How can we help?"
            value={form.subject}
            onChange={(e) => update("subject", e.target.value)}
            required
          />
        </Field>
      </div>

      <Field label="Message" htmlFor="contact-message" error={errors.message}>
        <Textarea
          id="contact-message"
          name="message"
          placeholder="Tell us a little about your enquiry…"
          value={form.message}
          onChange={(e) => update("message", e.target.value)}
          required
        />
      </Field>

      <Button type="submit" loading={loading} size="lg" className="w-full sm:w-auto">
        {!loading && <Send className="h-4 w-4" />}
        {loading ? "Sending…" : "Send message"}
      </Button>
    </form>
  );
}
