"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Send } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Textarea } from "@/components/ui/Form";
import { useToast } from "@/components/providers/ToastProvider";
import { apiFetch } from "@/lib/client";

export function TicketReplyForm({
  ticketId,
  closed,
}: {
  ticketId: string;
  closed: boolean;
}) {
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const toast = useToast();
  const router = useRouter();

  if (closed) {
    return (
      <p className="rounded-xl bg-navy-50 px-4 py-3 text-sm text-navy-500">
        This ticket is closed. Please open a new ticket if you need further help.
      </p>
    );
  }

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (message.trim().length < 2) {
      toast.error("Please enter a message.");
      return;
    }

    setLoading(true);
    try {
      await apiFetch(`/api/tickets/${ticketId}`, {
        method: "POST",
        body: JSON.stringify({ message: message.trim() }),
      });
      setMessage("");
      toast.success("Reply sent.");
      router.refresh();
    } catch (error) {
      toast.error((error as Error).message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={submit} className="space-y-3">
      <Textarea
        value={message}
        onChange={(event) => setMessage(event.target.value)}
        placeholder="Type your reply..."
      />
      <div className="flex justify-end">
        <Button type="submit" loading={loading}>
          <Send className="h-4 w-4" /> Send reply
        </Button>
      </div>
    </form>
  );
}
