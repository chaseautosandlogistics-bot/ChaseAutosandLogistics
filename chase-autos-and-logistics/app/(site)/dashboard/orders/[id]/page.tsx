import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, MapPin } from "lucide-react";
import { requireUser } from "@/lib/auth";
import { getOrderForUser } from "@/services/orders";
import { StatusBadge } from "@/components/ui/Badge";
import { SafeImage } from "@/components/ui/SafeImage";
import { PayButton } from "@/components/cart/PayButton";
import { cn, formatDate, formatDateTime, formatNaira } from "@/lib/utils";
import type { IOrderItem } from "@/models/Order";

const TIMELINE = [
  "pending",
  "confirmed",
  "processing",
  "awaiting_shipment",
  "shipped",
  "delivered",
];

function itemHref(item: IOrderItem) {
  return item.productType === "car"
    ? `/cars/${item.slug}`
    : `/electronics/${item.slug}`;
}

export default async function OrderDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const user = await requireUser();
  const { id } = await params;
  const order = await getOrderForUser(id, user._id.toString());
  if (!order) notFound();

  const currentIndex = TIMELINE.indexOf(order.status);
  const isCancelledOrRefunded =
    order.status === "cancelled" || order.status === "refunded";

  return (
    <div className="space-y-6">
      <Link
        href="/dashboard/orders"
        className="inline-flex items-center gap-2 text-sm font-medium text-navy-500 transition hover:text-navy-900"
      >
        <ArrowLeft className="h-4 w-4" /> Back to orders
      </Link>

      <div className="card p-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <h2 className="font-display text-2xl font-bold text-navy-900">
              {order.orderNumber}
            </h2>
            <p className="mt-1 text-sm text-navy-500">
              Placed on {formatDateTime(order.createdAt)}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <StatusBadge status={order.status} />
            <StatusBadge status={order.paymentStatus} />
          </div>
        </div>

        {order.paymentStatus !== "success" && (
          <div className="mt-6 flex flex-wrap items-center justify-between gap-4 rounded-xl bg-navy-50 p-4">
            <p className="text-sm text-navy-600">
              This order is awaiting payment of{" "}
              <span className="font-semibold text-navy-900">
                {formatNaira(order.total)}
              </span>
              .
            </p>
            <PayButton
              purpose="order"
              orderId={order._id.toString()}
              label={`Pay ${formatNaira(order.total)}`}
            />
          </div>
        )}
      </div>

      <section className="card p-6">
        <h3 className="font-display text-lg font-bold text-navy-900">Items</h3>
        <div className="mt-4 space-y-4">
          {order.items.map((item, index) => (
            <div
              key={item._id?.toString() ?? index}
              className="flex gap-4 border-b border-navy-100 pb-4 last:border-0 last:pb-0"
            >
              <Link
                href={itemHref(item)}
                className="h-16 w-16 shrink-0 overflow-hidden rounded-xl bg-navy-50"
              >
                <SafeImage
                  src={item.image}
                  alt={item.name}
                  className="h-full w-full"
                />
              </Link>
              <div className="flex min-w-0 flex-1 flex-col justify-between">
                <div>
                  <Link
                    href={itemHref(item)}
                    className="line-clamp-2 font-semibold text-navy-900 transition hover:text-brand-red"
                  >
                    {item.name}
                  </Link>
                  <p className="mt-0.5 text-xs uppercase tracking-wide text-navy-400">
                    {item.productType === "car" ? "Vehicle" : "Electronics"}
                  </p>
                </div>
                <p className="text-sm text-navy-500">
                  {formatNaira(item.unitPrice)} × {item.quantity}
                </p>
              </div>
              <span className="shrink-0 text-sm font-bold text-navy-900">
                {formatNaira(item.total)}
              </span>
            </div>
          ))}
        </div>

        <dl className="mt-6 space-y-3 border-t border-navy-100 pt-6 text-sm">
          <div className="flex justify-between text-navy-600">
            <dt>Subtotal</dt>
            <dd className="font-medium text-navy-900">
              {formatNaira(order.subtotal)}
            </dd>
          </div>
          {order.discount > 0 && (
            <div className="flex justify-between text-emerald-600">
              <dt>
                Discount{order.couponCode ? ` (${order.couponCode})` : ""}
              </dt>
              <dd className="font-medium">-{formatNaira(order.discount)}</dd>
            </div>
          )}
          <div className="flex justify-between text-navy-600">
            <dt>Delivery</dt>
            <dd className="font-medium text-navy-900">
              {order.deliveryFee > 0
                ? formatNaira(order.deliveryFee)
                : "Free"}
            </dd>
          </div>
          <div className="flex justify-between border-t border-navy-100 pt-3 text-base">
            <dt className="font-semibold text-navy-900">Total</dt>
            <dd className="font-bold text-navy-900">
              {formatNaira(order.total)}
            </dd>
          </div>
        </dl>
      </section>

      <div className="grid gap-6 lg:grid-cols-2">
        <section className="card p-6">
          <h3 className="flex items-center gap-2 font-display text-lg font-bold text-navy-900">
            <MapPin className="h-4 w-4 text-brand-red" /> Shipping address
          </h3>
          <div className="mt-4 space-y-1 text-sm text-navy-600">
            <p className="font-medium text-navy-900">
              {order.customer.fullName}
            </p>
            <p>{order.customer.phone}</p>
            <p>{order.customer.email}</p>
            <p className="pt-2">{order.shippingAddress.street}</p>
            <p>
              {[
                order.shippingAddress.city,
                order.shippingAddress.state,
                order.shippingAddress.country,
              ]
                .filter(Boolean)
                .join(", ")}
              {order.shippingAddress.postalCode
                ? ` ${order.shippingAddress.postalCode}`
                : ""}
            </p>
          </div>
          {order.notes && (
            <p className="mt-4 rounded-xl bg-navy-50 px-4 py-3 text-sm text-navy-600">
              <span className="font-semibold text-navy-800">Notes: </span>
              {order.notes}
            </p>
          )}
          {order.trackingNumber && (
            <p className="mt-4 text-sm text-navy-600">
              <span className="font-semibold text-navy-800">Tracking: </span>
              {order.trackingNumber}
              {order.carrier ? ` (${order.carrier})` : ""}
            </p>
          )}
        </section>

        <section className="card p-6">
          <h3 className="font-display text-lg font-bold text-navy-900">
            Order status
          </h3>
          {isCancelledOrRefunded ? (
            <div className="mt-4 flex items-center gap-3 rounded-xl bg-red-50 px-4 py-3">
              <StatusBadge status={order.status} />
              <span className="text-sm text-navy-600">
                This order was {order.status}.
              </span>
            </div>
          ) : (
            <ol className="mt-5 space-y-4">
              {TIMELINE.map((status, index) => {
                const reached = index <= currentIndex;
                return (
                  <li key={status} className="flex items-center gap-3">
                    <span
                      className={cn(
                        "flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs font-bold",
                        reached
                          ? "bg-navy text-white"
                          : "bg-navy-100 text-navy-400"
                      )}
                    >
                      {index + 1}
                    </span>
                    <StatusBadge status={status} />
                  </li>
                );
              })}
            </ol>
          )}
          <p className="mt-4 text-xs text-navy-400">
            Last updated {formatDate(order.updatedAt)}
          </p>
        </section>
      </div>
    </div>
  );
}
