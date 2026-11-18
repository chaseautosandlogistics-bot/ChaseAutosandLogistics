import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Clock, Info } from "lucide-react";
import { requireUser } from "@/lib/auth";
import { getPreorderForUser } from "@/services/preorders";
import { StatusBadge } from "@/components/ui/Badge";
import { SafeImage } from "@/components/ui/SafeImage";
import { PayButton } from "@/components/cart/PayButton";
import { RequestCancellationButton } from "@/components/cart/RequestCancellationButton";
import { formatDate, formatDateTime, formatNaira } from "@/lib/utils";

export default async function PreorderDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const user = await requireUser();
  const { id } = await params;
  const preorder = await getPreorderForUser(id, user._id.toString());
  if (!preorder) notFound();

  const productHref =
    preorder.productType === "car"
      ? `/cars/${preorder.productSlug}`
      : `/electronics/${preorder.productSlug}`;

  const canPayDeposit = preorder.amountPaid === 0 && preorder.depositAmount > 0;
  const canPayBalance = preorder.outstandingBalance > 0 && preorder.amountPaid > 0;
  const isClosed = ["cancelled", "refunded", "delivered"].includes(
    preorder.status
  );

  return (
    <div className="space-y-6">
      <Link
        href="/dashboard/preorders"
        className="inline-flex items-center gap-2 text-sm font-medium text-navy-500 transition hover:text-navy-900"
      >
        <ArrowLeft className="h-4 w-4" /> Back to preorders
      </Link>

      <div className="card p-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <h2 className="font-display text-2xl font-bold text-navy-900">
              {preorder.reference}
            </h2>
            <p className="mt-1 text-sm text-navy-500">
              Submitted on {formatDateTime(preorder.createdAt)}
            </p>
          </div>
          <StatusBadge status={preorder.status} />
        </div>

        <div className="mt-6 flex gap-4">
          <Link
            href={productHref}
            className="h-24 w-24 shrink-0 overflow-hidden rounded-xl bg-navy-50"
          >
            <SafeImage
              src={preorder.productImage}
              alt={preorder.productName}
              className="h-full w-full"
            />
          </Link>
          <div className="min-w-0 flex-1">
            <Link
              href={productHref}
              className="line-clamp-2 font-semibold text-navy-900 transition hover:text-brand-red"
            >
              {preorder.productName}
            </Link>
            <p className="mt-1 text-xs uppercase tracking-wide text-navy-400">
              {preorder.productType === "car" ? "Vehicle" : "Electronics"}
            </p>
            <p className="mt-2 text-sm text-navy-500">
              {formatNaira(preorder.unitPrice)} × {preorder.quantity}
            </p>
            {preorder.estimatedDelivery && (
              <p className="mt-2 inline-flex items-center gap-1.5 text-sm text-navy-500">
                <Clock className="h-4 w-4 text-brand-red" />
                Estimated delivery: {preorder.estimatedDelivery}
              </p>
            )}
          </div>
        </div>

        {!isClosed && (canPayDeposit || canPayBalance) && (
          <div className="mt-6 flex flex-wrap items-center justify-between gap-4 rounded-xl bg-navy-50 p-4">
            <p className="text-sm text-navy-600">
              {canPayDeposit ? (
                <>
                  Pay a deposit of{" "}
                  <span className="font-semibold text-navy-900">
                    {formatNaira(preorder.depositAmount)}
                  </span>{" "}
                  to confirm your preorder.
                </>
              ) : (
                <>
                  Outstanding balance:{" "}
                  <span className="font-semibold text-navy-900">
                    {formatNaira(preorder.outstandingBalance)}
                  </span>
                </>
              )}
            </p>
            {canPayDeposit ? (
              <PayButton
                purpose="preorder"
                preorderId={preorder._id.toString()}
                kind="deposit"
                label="Pay deposit"
              />
            ) : (
              <PayButton
                purpose="preorder"
                preorderId={preorder._id.toString()}
                kind="balance"
                label="Pay balance"
              />
            )}
          </div>
        )}
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <section className="card p-6">
          <h3 className="font-display text-lg font-bold text-navy-900">
            Payment breakdown
          </h3>
          <dl className="mt-5 space-y-3 text-sm">
            <div className="flex justify-between text-navy-600">
              <dt>Unit price</dt>
              <dd className="font-medium text-navy-900">
                {formatNaira(preorder.unitPrice)}
              </dd>
            </div>
            <div className="flex justify-between text-navy-600">
              <dt>Quantity</dt>
              <dd className="font-medium text-navy-900">{preorder.quantity}</dd>
            </div>
            <div className="flex justify-between text-navy-600">
              <dt>Total price</dt>
              <dd className="font-medium text-navy-900">
                {formatNaira(preorder.totalPrice)}
              </dd>
            </div>
            <div className="flex justify-between text-navy-600">
              <dt>Deposit amount</dt>
              <dd className="font-medium text-navy-900">
                {formatNaira(preorder.depositAmount)}
              </dd>
            </div>
            <div className="flex justify-between text-emerald-600">
              <dt>Amount paid</dt>
              <dd className="font-semibold">{formatNaira(preorder.amountPaid)}</dd>
            </div>
            <div className="flex justify-between border-t border-navy-100 pt-3 text-base">
              <dt className="font-semibold text-navy-900">Outstanding balance</dt>
              <dd className="font-bold text-navy-900">
                {formatNaira(preorder.outstandingBalance)}
              </dd>
            </div>
          </dl>
        </section>

        <section className="card p-6">
          <h3 className="font-display text-lg font-bold text-navy-900">
            Preorder details
          </h3>
          <dl className="mt-5 space-y-3 text-sm">
            <div className="flex justify-between text-navy-600">
              <dt>Payment status</dt>
              <dd>
                <StatusBadge status={preorder.paymentStatus} />
              </dd>
            </div>
            {preorder.expectedArrival && (
              <div className="flex justify-between text-navy-600">
                <dt>Expected arrival</dt>
                <dd className="font-medium text-navy-900">
                  {formatDate(preorder.expectedArrival)}
                </dd>
              </div>
            )}
            <div className="flex justify-between text-navy-600">
              <dt>Last updated</dt>
              <dd className="font-medium text-navy-900">
                {formatDate(preorder.updatedAt)}
              </dd>
            </div>
          </dl>

          {preorder.notes && (
            <p className="mt-4 rounded-xl bg-navy-50 px-4 py-3 text-sm text-navy-600">
              <span className="font-semibold text-navy-800">Notes: </span>
              {preorder.notes}
            </p>
          )}

          {preorder.cancellationRequested ? (
            <div className="mt-5 flex items-start gap-2 rounded-xl bg-amber-50 px-4 py-3 text-sm text-amber-700">
              <Info className="mt-0.5 h-4 w-4 shrink-0" />
              <span>
                Cancellation requested
                {preorder.cancellationReason
                  ? `: ${preorder.cancellationReason}`
                  : "."}{" "}
                Our team will review it shortly.
              </span>
            </div>
          ) : (
            !isClosed && (
              <div className="mt-5">
                <RequestCancellationButton
                  preorderId={preorder._id.toString()}
                />
              </div>
            )
          )}
        </section>
      </div>
    </div>
  );
}
