"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Check, Star, Trash2, X } from "lucide-react";
import { apiFetch } from "@/lib/client";
import { useToast } from "@/components/providers/ToastProvider";
import { ConfirmDialog } from "@/components/ui/Modal";
import { Badge } from "@/components/ui/Badge";
import { cn, formatDate, truncate } from "@/lib/utils";
import type { ReviewDTO } from "@/components/admin/types";

function Rating({ value }: { value: number }) {
  return (
    <span className="flex items-center gap-0.5">
      {Array.from({ length: 5 }).map((_, index) => (
        <Star
          key={index}
          className={cn(
            "h-3.5 w-3.5",
            index < value
              ? "fill-amber-400 text-amber-400"
              : "text-navy-200"
          )}
        />
      ))}
    </span>
  );
}

export function ReviewsTable({ reviews }: { reviews: ReviewDTO[] }) {
  const router = useRouter();
  const { success, error: toastError } = useToast();
  const [busyId, setBusyId] = useState<string | null>(null);
  const [target, setTarget] = useState<ReviewDTO | null>(null);
  const [deleting, setDeleting] = useState(false);

  async function moderate(review: ReviewDTO, status: "approved" | "rejected") {
    setBusyId(review._id);
    try {
      await apiFetch("/api/admin/reviews", {
        method: "PATCH",
        body: JSON.stringify({ id: review._id, status }),
      });
      success(status === "approved" ? "Review approved." : "Review rejected.");
      router.refresh();
    } catch (err) {
      toastError(err instanceof Error ? err.message : "Update failed.");
    } finally {
      setBusyId(null);
    }
  }

  async function confirmDelete() {
    if (!target) return;
    setDeleting(true);
    try {
      await apiFetch(`/api/admin/reviews?id=${target._id}`, {
        method: "DELETE",
      });
      success("Review deleted.");
      setTarget(null);
      router.refresh();
    } catch (err) {
      toastError(err instanceof Error ? err.message : "Delete failed.");
    } finally {
      setDeleting(false);
    }
  }

  return (
    <>
      <div className="table-wrap">
        <table className="table">
          <thead>
            <tr>
              <th>Product</th>
              <th>Reviewer</th>
              <th>Rating</th>
              <th>Comment</th>
              <th>Status</th>
              <th>Date</th>
              <th className="text-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            {reviews.map((review) => (
              <tr key={review._id}>
                <td>
                  <p className="font-medium text-navy-900">
                    {review.productName}
                  </p>
                  <p className="text-xs capitalize text-navy-400">
                    {review.productType}
                  </p>
                </td>
                <td>{review.userName}</td>
                <td>
                  <Rating value={review.rating} />
                </td>
                <td className="max-w-[280px]">
                  {review.title && (
                    <p className="font-medium text-navy-900">{review.title}</p>
                  )}
                  <p className="text-sm text-navy-500">
                    {truncate(review.comment, 120)}
                  </p>
                </td>
                <td>
                  <Badge
                    tone={
                      review.status === "approved"
                        ? "success"
                        : review.status === "rejected"
                          ? "danger"
                          : "warning"
                    }
                  >
                    {review.status}
                  </Badge>
                </td>
                <td className="whitespace-nowrap text-navy-500">
                  {formatDate(review.createdAt)}
                </td>
                <td>
                  <div className="flex items-center justify-end gap-2">
                    {review.status !== "approved" && (
                      <button
                        onClick={() => moderate(review, "approved")}
                        disabled={busyId === review._id}
                        className="flex h-9 w-9 items-center justify-center rounded-lg border border-emerald-200 text-emerald-600 transition hover:border-emerald-500 disabled:opacity-50"
                        aria-label="Approve"
                      >
                        <Check className="h-4 w-4" />
                      </button>
                    )}
                    {review.status !== "rejected" && (
                      <button
                        onClick={() => moderate(review, "rejected")}
                        disabled={busyId === review._id}
                        className="flex h-9 w-9 items-center justify-center rounded-lg border border-navy-200 text-navy-600 transition hover:border-amber-500 hover:text-amber-600 disabled:opacity-50"
                        aria-label="Reject"
                      >
                        <X className="h-4 w-4" />
                      </button>
                    )}
                    <button
                      onClick={() => setTarget(review)}
                      className="flex h-9 w-9 items-center justify-center rounded-lg border border-navy-200 text-navy-600 transition hover:border-brand-red hover:text-brand-red"
                      aria-label="Delete"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <ConfirmDialog
        open={Boolean(target)}
        title="Delete review"
        message={`Delete the review by "${target?.userName ?? ""}"? This cannot be undone.`}
        confirmLabel="Delete"
        loading={deleting}
        onConfirm={confirmDelete}
        onCancel={() => setTarget(null)}
      />
    </>
  );
}
