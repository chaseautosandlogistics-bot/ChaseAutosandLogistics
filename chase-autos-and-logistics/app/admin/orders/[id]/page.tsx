import mongoose from "mongoose";
import { notFound } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, MapPin, Package, User as UserIcon } from "lucide-react";
import { connectDB, isDbConfigured } from "@/lib/db";
import { Order } from "@/models/Order";
import { User } from "@/models/User";
import { ORDER_TYPE_LABELS } from "@/lib/constants";
import { AdminPageHeader } from "@/components/admin/AdminUI";
import { OrderDetailControls } from "@/components/admin/OrderDetailControls";
import { StatusBadge } from "@/components/ui/Badge";
import { SafeImage } from "@/components/ui/SafeImage";
import { formatDateTime, formatNaira } from "@/lib/utils";
import { toDTO, type OrderDTO } from "@/components/admin/types";

export const dynamic = "force-dynamic";

interface CustomerInfo {
  fullName: string;
  email: string;
  phone: string;
  status: string;
}

export default async function AdminOrderDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  if (!mongoose.isValidObjectId(id) || !isDbConfigured()) notFound();

  await connectDB();
  const order = await Order.findById(id).lean();
  if (!order) notFound();

  const data = toDTO<OrderDTO>(order);
  const customerDoc = await User.findById(data.user)
    .select("fullName email phone status")
    .lean();
  const customer = customerDoc
    ? toDTO<CustomerInfo>(customerDoc)
    : {
        fullName: data.customer?.fullName ?? "—",
        email: data.customer?.email ?? "—",
        phone: data.customer?.phone ?? "—",
        status: "unknown",
      };

  return (
    <div>
      <AdminPageHeader
        title={`Order ${data.orderNumber}`}
        description={`Placed ${formatDateTime(data.createdAt)} · ${ORDER_TYPE_LABELS[data.orderType] ?? data.orderType}`}
        actions={
          <Link href="/admin/orders" className="btn-outline !py-2.5">
            <ArrowLeft className="h-4 w-4" /> Back to orders
          </Link>
        }
      />

      <div className="mb-5 flex flex-wrap gap-3">
        <StatusBadge status={data.status} />
        <StatusBadge status={data.paymentStatus} />
        {data.paymentReference && (
          <span className="badge bg-navy-100 text-navy-600">
            Ref: {data.paymentReference}
          </span>
        )}
      </div>

      <div className="grid grid-cols-1 gap-5 xl:grid-cols-3">
        <div className="space-y-5 xl:col-span-2">
          <section className="card p-5">
            <h2 className="mb-4 flex items-center gap-2 font-display text-base font-bold text-navy-900">
              <Package className="h-4 w-4 text-brand-red" /> Items
            </h2>
            <div className="space-y-3">
              {data.items.map((item, index) => (
                <div
                  key={item._id ?? index}
                  className="flex items-center gap-3 rounded-xl border border-navy-100 p-3"
                >
                  <SafeImage
                    src={item.image}
                    alt={item.name}
                    className="h-14 w-14 shrink-0 rounded-lg"
                  />
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-medium text-navy-900">
                      {item.name}
                    </p>
                    <p className="text-xs text-navy-400">
                      {ORDER_TYPE_LABELS[item.productType] ?? item.productType} ·{" "}
                      Qty {item.quantity}
                      {item.preorder ? " · Preorder" : ""}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="font-semibold text-navy-900">
                      {formatNaira(item.total)}
                    </p>
                    <p className="text-xs text-navy-400">
                      {formatNaira(item.unitPrice)} each
                    </p>
                  </div>
                </div>
              ))}
            </div>

            <dl className="mt-5 space-y-2 border-t border-navy-100 pt-4 text-sm">
              <Row label="Subtotal" value={formatNaira(data.subtotal)} />
              <Row label="Delivery fee" value={formatNaira(data.deliveryFee)} />
              {data.discount > 0 && (
                <Row
                  label={`Discount${data.couponCode ? ` (${data.couponCode})` : ""}`}
                  value={`- ${formatNaira(data.discount)}`}
                />
              )}
              <div className="flex items-center justify-between border-t border-navy-100 pt-3 text-base font-bold text-navy-900">
                <span>Total</span>
                <span>{formatNaira(data.total)}</span>
              </div>
            </dl>
          </section>

          <section className="card p-5">
            <h2 className="mb-3 flex items-center gap-2 font-display text-base font-bold text-navy-900">
              <MapPin className="h-4 w-4 text-brand-red" /> Shipping address
            </h2>
            <p className="text-sm text-navy-700">
              {data.shippingAddress?.street}
              <br />
              {data.shippingAddress?.city}, {data.shippingAddress?.state}
              <br />
              {data.shippingAddress?.country}
              {data.shippingAddress?.postalCode
                ? ` · ${data.shippingAddress.postalCode}`
                : ""}
            </p>
            {data.notes && (
              <p className="mt-3 rounded-xl bg-navy-50 p-3 text-sm text-navy-600">
                <span className="font-semibold">Customer note: </span>
                {data.notes}
              </p>
            )}
          </section>

          <OrderDetailControls order={data} />
        </div>

        <div className="space-y-5">
          <section className="card p-5">
            <h2 className="mb-3 flex items-center gap-2 font-display text-base font-bold text-navy-900">
              <UserIcon className="h-4 w-4 text-brand-red" /> Customer
            </h2>
            <p className="font-semibold text-navy-900">{customer.fullName}</p>
            <p className="text-sm text-navy-500">{customer.email}</p>
            <p className="text-sm text-navy-500">{customer.phone}</p>
            <div className="mt-3">
              <span className="badge bg-navy-100 capitalize text-navy-600">
                {customer.status}
              </span>
            </div>
          </section>

          <section className="card p-5">
            <h2 className="mb-3 font-display text-base font-bold text-navy-900">
              Timeline
            </h2>
            <ul className="space-y-2 text-sm text-navy-600">
              <li>Created · {formatDateTime(data.createdAt)}</li>
              <li>Last updated · {formatDateTime(data.updatedAt)}</li>
            </ul>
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
