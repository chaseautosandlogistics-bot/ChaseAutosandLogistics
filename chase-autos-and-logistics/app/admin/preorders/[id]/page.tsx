import mongoose from "mongoose";
import { notFound } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, User as UserIcon } from "lucide-react";
import { connectDB, isDbConfigured } from "@/lib/db";
import { Preorder } from "@/models/Preorder";
import { AdminPageHeader } from "@/components/admin/AdminUI";
import { PreorderDetailControls } from "@/components/admin/PreorderDetailControls";
import { StatusBadge } from "@/components/ui/Badge";
import { SafeImage } from "@/components/ui/SafeImage";
import { formatDate, formatDateTime, formatNaira } from "@/lib/utils";
import { toDTO, type PreorderDTO } from "@/components/admin/types";

export const dynamic = "force-dynamic";

export default async function AdminPreorderDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  if (!mongoose.isValidObjectId(id) || !isDbConfigured()) notFound();

  await connectDB();
  const preorder = await Preorder.findById(id).lean();
  if (!preorder) notFound();

  const data = toDTO<PreorderDTO>(preorder);

  return (
    <div>
      <AdminPageHeader
        title={`Preorder ${data.reference}`}
        description={`Created ${formatDateTime(data.createdAt)}`}
        actions={
          <Link href="/admin/preorders" className="btn-outline !py-2.5">
            <ArrowLeft className="h-4 w-4" /> Back to preorders
          </Link>
        }
      />

      <div className="mb-5 flex flex-wrap gap-3">
        <StatusBadge status={data.status} />
        <StatusBadge status={data.paymentStatus} />
        {data.cancellationRequested && (
          <span className="badge bg-amber-100 text-amber-700">
            Cancellation requested
          </span>
        )}
      </div>

      <div className="grid grid-cols-1 gap-5 xl:grid-cols-3">
        <div className="space-y-5 xl:col-span-2">
          <section className="card p-5">
            <h2 className="mb-4 font-display text-base font-bold text-navy-900">
              Product
            </h2>
            <div className="flex items-center gap-3">
              <SafeImage
                src={data.productImage}
                alt={data.productName}
                className="h-16 w-16 shrink-0 rounded-lg"
              />
              <div className="min-w-0">
                <p className="font-semibold text-navy-900">{data.productName}</p>
                <p className="text-xs capitalize text-navy-400">
                  {data.productType} · Qty {data.quantity}
                </p>
              </div>
            </div>

            <dl className="mt-5 space-y-2 border-t border-navy-100 pt-4 text-sm">
              <Row label="Unit price" value={formatNaira(data.unitPrice)} />
              <Row label="Total price" value={formatNaira(data.totalPrice)} />
              <Row label="Deposit amount" value={formatNaira(data.depositAmount)} />
              <Row label="Amount paid" value={formatNaira(data.amountPaid)} />
              <div className="flex items-center justify-between border-t border-navy-100 pt-3 text-base font-bold text-navy-900">
                <span>Outstanding balance</span>
                <span>{formatNaira(data.outstandingBalance)}</span>
              </div>
            </dl>
          </section>

          <section className="card p-5">
            <h2 className="mb-3 font-display text-base font-bold text-navy-900">
              Delivery
            </h2>
            <ul className="space-y-2 text-sm text-navy-600">
              <li>
                Estimated delivery: {data.estimatedDelivery || "—"}
              </li>
              <li>
                Expected arrival:{" "}
                {data.expectedArrival ? formatDate(data.expectedArrival) : "—"}
              </li>
            </ul>
            {data.cancellationReason && (
              <p className="mt-3 rounded-xl bg-amber-50 p-3 text-sm text-amber-700">
                <span className="font-semibold">Cancellation reason: </span>
                {data.cancellationReason}
              </p>
            )}
            {data.notes && (
              <p className="mt-3 rounded-xl bg-navy-50 p-3 text-sm text-navy-600">
                <span className="font-semibold">Customer note: </span>
                {data.notes}
              </p>
            )}
          </section>

          <PreorderDetailControls preorder={data} />
        </div>

        <div className="space-y-5">
          <section className="card p-5">
            <h2 className="mb-3 flex items-center gap-2 font-display text-base font-bold text-navy-900">
              <UserIcon className="h-4 w-4 text-brand-red" /> Customer
            </h2>
            <p className="font-semibold text-navy-900">
              {data.customer?.fullName ?? "—"}
            </p>
            <p className="text-sm text-navy-500">{data.customer?.email}</p>
            <p className="text-sm text-navy-500">{data.customer?.phone}</p>
          </section>
        </div>
      </div>
    </div>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between">
      <dt className="text-navy-500">{label}</dt>
      <dd className="font-medium text-navy-900">{value}</dd>
    </div>
  );
}
