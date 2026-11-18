"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";
import { Field, Textarea } from "@/components/ui/Form";
import { useToast } from "@/components/providers/ToastProvider";
import { apiFetch } from "@/lib/client";

export function RequestCancellationButton({
  preorderId,
  disabled,
}: {
  preorderId: string;
  disabled?: boolean;
}) {
  const [open, setOpen] = useState(false);
  const [reason, setReason] = useState("");
  const [loading, setLoading] = useState(false);
  const toast = useToast();
  const router = useRouter();

  async function submit() {
    setLoading(true);
    try {
      await apiFetch(`/api/preorders/${preorderId}`, {
        method: "PATCH",
        body: JSON.stringify({ reason: reason.trim() || undefined }),
      });
      toast.success("Cancellation request submitted.");
      setOpen(false);
      router.refresh();
    } catch (error) {
      toast.error((error as Error).message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <>
      <Button
        variant="outline"
        onClick={() => setOpen(true)}
        disabled={disabled}
      >
        Request cancellation
      </Button>

      <Modal
        open={open}
        onClose={() => setOpen(false)}
        title="Request cancellation"
        description="Tell us why you'd like to cancel this preorder. Our team will review your request."
        footer={
          <>
            <button
              type="button"
              className="btn-outline"
              onClick={() => setOpen(false)}
            >
              Keep preorder
            </button>
            <Button onClick={submit} loading={loading}>
              Submit request
            </Button>
          </>
        }
      >
        <Field label="Reason (optional)" htmlFor="cancel-reason">
          <Textarea
            id="cancel-reason"
            value={reason}
            onChange={(event) => setReason(event.target.value)}
            placeholder="Let us know why you're cancelling this preorder..."
          />
        </Field>
      </Modal>
    </>
  );
}
