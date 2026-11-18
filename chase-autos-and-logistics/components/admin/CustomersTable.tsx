"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Eye, UserCheck, UserX } from "lucide-react";
import { apiFetch } from "@/lib/client";
import { useToast } from "@/components/providers/ToastProvider";
import { Modal } from "@/components/ui/Modal";
import { Badge, StatusBadge } from "@/components/ui/Badge";
import { cn, formatDate, formatDateTime, formatNaira, initials } from "@/lib/utils";
import type { CustomerSummaryDTO } from "@/components/admin/types";

interface CustomerOrderSummary {
  _id: string;
  orderNumber: string;
  total: number;
  status: string;
  paymentStatus: string;
  createdAt: string;
}

interface CustomerPreorderSummary {
  _id: string;
  reference: string;
  productName: string;
  totalPrice: number;
  status: string;
  createdAt: string;
}

interface CustomerDetail {
  user: CustomerSummaryDTO;
  orders: CustomerOrderSummary[];
  preorders: CustomerPreorderSummary[];
}

export function CustomersTable({
  customers,
}: {
  customers: CustomerSummaryDTO[];
}) {
  const router = useRouter();
  const { success, error: toastError } = useToast();
  const [busyId, setBusyId] = useState<string | null>(null);
  const [detail, setDetail] = useState<CustomerDetail | null>(null);
  const [loading, setLoading] = useState(false);

  async function toggleStatus(customer: CustomerSummaryDTO) {
    const next = customer.status === "suspended" ? "active" : "suspended";
    setBusyId(customer._id);
    try {
      await apiFetch("/api/admin/customers", {
        method: "PATCH",
        body: JSON.stringify({ id: customer._id, status: next }),
      });
      success(
        next === "suspended" ? "Customer suspended." : "Customer reactivated."
      );
      router.refresh();
    } catch (err) {
      toastError(err instanceof Error ? err.message : "Update failed.");
    } finally {
      setBusyId(null);
    }
  }

  async function openDetail(customer: CustomerSummaryDTO) {
    setLoading(true);
    try {
      const data = await apiFetch<CustomerDetail>("/api/admin/customers", {
        method: "POST",
        body: JSON.stringify({ id: customer._id }),
      });
      setDetail(data);
    } catch (err) {
      toastError(err instanceof Error ? err.message : "Could not load customer.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <>
      <div className="table-wrap">
        <table className="table">
          <thead>
            <tr>
              <th>Customer</th>
              <th>Phone</th>
              <th>Status</th>
              <th>Email verified</th>
              <th>Registered</th>
              <th className="text-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            {customers.map((customer) => (
              <tr key={customer._id}>
                <td>
                  <div className="flex items-center gap-3">
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-navy-100 text-xs font-bold text-navy-700">
                      {initials(customer.fullName)}
                    </span>
                    <div className="min-w-0">
                      <p className="truncate font-semibold text-navy-900">
                        {customer.fullName}
                      </p>
                      <p className="truncate text-xs text-navy-400">
                        {customer.email}
                      </p>
                    </div>
                  </div>
                </td>
                <td className="whitespace-nowrap">{customer.phone}</td>
                <td>
                  <Badge
                    tone={customer.status === "suspended" ? "danger" : "success"}
                  >
                    {customer.status}
                  </Badge>
                </td>
                <td>
                  {customer.emailVerified ? (
                    <span className="text-xs font-semibold text-emerald-600">
                      Verified
                    </span>
                  ) : (
                    <span className="text-xs text-navy-400">Unverified</span>
                  )}
                </td>
                <td className="whitespace-nowrap text-navy-500">
                  {formatDate(customer.createdAt)}
                </td>
                <td>
                  <div className="flex items-center justify-end gap-2">
                    <button
                      onClick={() => openDetail(customer)}
                      disabled={loading}
                      className="flex h-9 w-9 items-center justify-center rounded-lg border border-navy-200 text-navy-600 transition hover:border-navy-900 hover:text-navy-900 disabled:opacity-50"
                      aria-label="View customer"
                    >
                      <Eye className="h-4 w-4" />
                    </button>
                    <button
                      onClick={() => toggleStatus(customer)}
                      disabled={busyId === customer._id}
                      className={cn(
                        "flex h-9 w-9 items-center justify-center rounded-lg border transition disabled:opacity-50",
                        customer.status === "suspended"
                          ? "border-emerald-200 text-emerald-600 hover:border-emerald-500"
                          : "border-navy-200 text-navy-600 hover:border-brand-red hover:text-brand-red"
                      )}
                      aria-label={
                        customer.status === "suspended" ? "Reactivate" : "Suspend"
                      }
                    >
                      {customer.status === "suspended" ? (
                        <UserCheck className="h-4 w-4" />
                      ) : (
                        <UserX className="h-4 w-4" />
                      )}
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <Modal
        open={Boolean(detail)}
        onClose={() => setDetail(null)}
        title={detail?.user.fullName ?? "Customer"}
        description={detail?.user.email}
        size="lg"
      >
        {detail && (
          <div className="space-y-6">
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              <Stat label="Phone" value={detail.user.phone || "—"} />
              <Stat label="Status" value={detail.user.status} />
              <Stat label="Orders" value={String(detail.orders.length)} />
              <Stat label="Preorders" value={String(detail.preorders.length)} />
            </div>

            <div>
              <h4 className="mb-2 text-sm font-semibold text-navy-900">Orders</h4>
              {detail.orders.length === 0 ? (
                <p className="rounded-xl bg-navy-50 p-3 text-sm text-navy-400">
                  No orders yet.
                </p>
              ) : (
                <ul className="divide-y divide-navy-100 rounded-xl border border-navy-100">
                  {detail.orders.map((order) => (
                    <li
                      key={order._id}
                      className="flex items-center justify-between gap-3 p-3"
                    >
                      <div className="min-w-0">
                        <Link
                          href={`/admin/orders/${order._id}`}
                          className="font-semibold text-navy-900 hover:text-brand-red"
                        >
                          {order.orderNumber}
                        </Link>
                        <p className="text-xs text-navy-400">
                          {formatDateTime(order.createdAt)}
                        </p>
                      </div>
                      <div className="flex items-center gap-3">
                        <span className="text-sm font-medium text-navy-900">
                          {formatNaira(order.total)}
                        </span>
                        <StatusBadge status={order.status} />
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            <div>
              <h4 className="mb-2 text-sm font-semibold text-navy-900">
                Preorders
              </h4>
              {detail.preorders.length === 0 ? (
                <p className="rounded-xl bg-navy-50 p-3 text-sm text-navy-400">
                  No preorders yet.
                </p>
              ) : (
                <ul className="divide-y divide-navy-100 rounded-xl border border-navy-100">
                  {detail.preorders.map((preorder) => (
                    <li
                      key={preorder._id}
                      className="flex items-center justify-between gap-3 p-3"
                    >
                      <div className="min-w-0">
                        <Link
                          href={`/admin/preorders/${preorder._id}`}
                          className="font-semibold text-navy-900 hover:text-brand-red"
                        >
                          {preorder.reference}
                        </Link>
                        <p className="truncate text-xs text-navy-400">
                          {preorder.productName}
                        </p>
                      </div>
                      <div className="flex items-center gap-3">
                        <span className="text-sm font-medium text-navy-900">
                          {formatNaira(preorder.totalPrice)}
                        </span>
                        <StatusBadge status={preorder.status} />
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        )}
      </Modal>
    </>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-xl border border-navy-100 bg-navy-50/50 p-3">
      <p className="text-[11px] font-semibold uppercase tracking-wide text-navy-400">
        {label}
      </p>
      <p className="mt-1 truncate text-sm font-semibold capitalize text-navy-900">
        {value}
      </p>
    </div>
  );
}
