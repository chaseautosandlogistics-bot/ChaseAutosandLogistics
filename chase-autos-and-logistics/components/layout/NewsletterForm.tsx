"use client";

import { useState } from "react";
import { Send } from "lucide-react";
import { useToast } from "@/components/providers/ToastProvider";
import { apiFetch } from "@/lib/client";

export function NewsletterForm() {
  const toast = useToast();
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!email) return;
    setLoading(true);
    try {
      await apiFetch("/api/newsletter", {
        method: "POST",
        body: JSON.stringify({ email }),
      });
      toast.success("You are subscribed. Welcome to Chase Autos and Logistics!");
      setEmail("");
    } catch (error) {
      toast.error((error as Error).message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={onSubmit} className="flex w-full flex-col gap-2 sm:flex-row">
      <input
        type="email"
        required
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        placeholder="Enter your email address"
        className="input border-white/15 bg-white/10 text-white placeholder:text-navy-300 focus:border-white focus:ring-white/20"
      />
      <button
        type="submit"
        disabled={loading}
        className="btn-primary shrink-0 !py-3"
      >
        {loading ? (
          <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/60 border-t-transparent" />
        ) : (
          <Send className="h-4 w-4" />
        )}
        Subscribe
      </button>
    </form>
  );
}
