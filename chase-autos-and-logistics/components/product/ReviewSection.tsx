"use client";

import { useState, type FormEvent } from "react";
import { usePathname, useRouter } from "next/navigation";
import { Send, Star } from "lucide-react";
import { Rating } from "@/components/ui/Feedback";
import { Field, Input, Textarea } from "@/components/ui/Form";
import { useToast } from "@/components/providers/ToastProvider";
import { apiFetch } from "@/lib/client";
import { cn, formatDate, initials } from "@/lib/utils";
import type { ProductType } from "@/lib/constants";

export interface ReviewItem {
  id: string;
  userName: string;
  rating: number;
  title?: string;
  comment: string;
  createdAt: string;
}

export function ReviewSection({
  productType,
  productId,
  initialReviews,
}: {
  productType: ProductType;
  productId: string;
  initialReviews: ReviewItem[];
}) {
  const router = useRouter();
  const pathname = usePathname();
  const toast = useToast();

  const [reviews] = useState<ReviewItem[]>(initialReviews);
  const [rating, setRating] = useState(5);
  const [title, setTitle] = useState("");
  const [comment, setComment] = useState("");
  const [loading, setLoading] = useState(false);

  const average = reviews.length
    ? reviews.reduce((sum, review) => sum + review.rating, 0) / reviews.length
    : 0;

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (comment.trim().length < 5) {
      toast.error("Please write a short comment about this product.");
      return;
    }

    setLoading(true);
    try {
      await apiFetch("/api/reviews", {
        method: "POST",
        body: JSON.stringify({
          productType,
          productId,
          rating,
          title: title.trim() || undefined,
          comment: comment.trim(),
        }),
      });
      toast.success(
        "Thanks! Your review was submitted and is pending approval."
      );
      setTitle("");
      setComment("");
      setRating(5);
      router.refresh();
    } catch (error) {
      const message = (error as Error).message;
      if (message.toLowerCase().includes("authentication")) {
        router.push(`/login?redirect=${encodeURIComponent(pathname)}`);
        return;
      }
      toast.error(message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <section>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="font-display text-xl font-bold text-navy-900">
          Customer reviews
        </h2>
        {reviews.length > 0 && (
          <div className="flex items-center gap-2">
            <Rating value={average} size="md" />
            <span className="text-sm text-navy-500">
              ({reviews.length} review{reviews.length === 1 ? "" : "s"})
            </span>
          </div>
        )}
      </div>

      {reviews.length === 0 ? (
        <p className="mt-4 rounded-xl border border-dashed border-navy-200 bg-navy-50/50 p-6 text-sm text-navy-500">
          No reviews yet — be the first to share your experience.
        </p>
      ) : (
        <ul className="mt-6 space-y-5">
          {reviews.map((review) => (
            <li key={review.id} className="card p-5">
              <div className="flex items-start gap-3">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-navy text-sm font-semibold text-white">
                  {initials(review.userName)}
                </span>
                <div className="flex-1">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-sm font-semibold text-navy-900">
                      {review.userName}
                    </span>
                    <span className="text-xs text-navy-400">
                      {formatDate(review.createdAt)}
                    </span>
                  </div>
                  <Rating value={review.rating} className="mt-1" />
                  {review.title && (
                    <p className="mt-2 font-medium text-navy-900">
                      {review.title}
                    </p>
                  )}
                  <p className="mt-1 text-sm leading-relaxed text-navy-600">
                    {review.comment}
                  </p>
                </div>
              </div>
            </li>
          ))}
        </ul>
      )}

      <form onSubmit={onSubmit} className="card mt-8 p-5 lg:p-6">
        <h3 className="font-display text-base font-semibold text-navy-900">
          Write a review
        </h3>
        <div className="mt-4 space-y-4">
          <div>
            <span className="label">Your rating</span>
            <div className="flex items-center gap-1">
              {[1, 2, 3, 4, 5].map((value) => (
                <button
                  key={value}
                  type="button"
                  onClick={() => setRating(value)}
                  aria-label={`Rate ${value} star${value === 1 ? "" : "s"}`}
                  className="p-0.5"
                >
                  <Star
                    className={cn(
                      "h-7 w-7 transition",
                      value <= rating
                        ? "fill-amber-400 text-amber-400"
                        : "text-navy-200 hover:text-amber-300"
                    )}
                  />
                </button>
              ))}
            </div>
          </div>

          <Field label="Title (optional)" htmlFor="review-title">
            <Input
              id="review-title"
              value={title}
              onChange={(event) => setTitle(event.target.value)}
              placeholder="Summarise your experience"
            />
          </Field>

          <Field label="Comment" htmlFor="review-comment">
            <Textarea
              id="review-comment"
              value={comment}
              onChange={(event) => setComment(event.target.value)}
              placeholder="Tell others what you liked about this product…"
            />
          </Field>

          <button type="submit" disabled={loading} className="btn-primary">
            {loading ? (
              <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/60 border-t-transparent" />
            ) : (
              <Send className="h-4 w-4" />
            )}
            Submit review
          </button>
        </div>
      </form>
    </section>
  );
}
