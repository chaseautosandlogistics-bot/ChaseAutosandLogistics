"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Package, Plus, Truck } from "lucide-react";
import { apiFetch } from "@/lib/client";
import { useToast } from "@/components/providers/ToastProvider";
import { Button } from "@/components/ui/Button";
import { Field, Input, Select, Textarea } from "@/components/ui/Form";
import { Modal } from "@/components/ui/Modal";
import { StatusBadge } from "@/components/ui/Badge";
import { formatDateTime } from "@/lib/utils";
import {
  SHIPMENT_STATUSES,
  SHIPMENT_STATUS_LABELS,
  type ShipmentDTO,
} from "@/components/admin/types";

export interface ShipmentOrderOption {
  _id: string;
  orderNumber: string;
  customer?: { fullName: string };
}

function orderLabel(order: ShipmentDTO["order"]) {
  if (!order || typeof order === "string") return "—";
  return order.orderNumber ?? order._id;
}

function customerLabel(order: ShipmentDTO["order"]) {
  if (!order || typeof order === "string") return "";
  return order.customer?.fullName ?? "";
}

export function ShipmentsManager({
  shipments,
  orders,
}: {
  shipments: ShipmentDTO[];
  orders: ShipmentOrderOption[];
}) {
  const router = useRouter();
  const { success, error: toastError } = useToast();
  const [creating, setCreating] = useState(false);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({
    orderId: orders[0]?._id ?? "",
    carrier: "",
    trackingNumber: "",
  });

  const [target, setTarget] = useState<ShipmentDTO | null>(null);
  const [update, setUpdate] = useState({
    status: SHIPMENT_STATUSES[0] as string,
    note: "",
    location: "",
  });

  async function submitCreate(event: React.FormEvent) {
    event.preventDefault();
    if (!form.orderId) {
      toastError("Select an order to ship.");
      return;
    }
    if (!form.carrier.trim()) {
      toastError("A carrier is required.");
      return;
    }
    setSaving(true);
    try {
      await apiFetch("/api/admin/shipments", {
        method: "POST",
        body: JSON.stringify({
          orderId: form.orderId,
          carrier: form.carrier.trim(),
          trackingNumber: form.trackingNumber.trim() || undefined,
        }),
      });
      success("Shipment created.");
      setCreating(false);
      setForm({ orderId: "", carrier: "", trackingNumber: "" });
      router.refresh();
    } catch (err) {
      toastError(err instanceof Error ? err.message : "Could not create shipment.");
    } finally {
      setSaving(false);
    }
  }

  function openUpdate(shipment: ShipmentDTO) {
    setTarget(shipment);
    setUpdate({ status: shipment.status, note: "", location: "" });
  }

  async function submitUpdate(event: React.FormEvent) {
    event.preventDefault();
    if (!target) return;
    setSaving(true);
    try {
      await apiFetch(`/api/admin/shipments/${target._id}`, {
        method: "PATCH",
        body: JSON.stringify({
          status: update.status,
          note: update.note.trim() || undefined,
          location: update.location.trim() || undefined,
        }),
      });
      success("Shipment updated.");
      setTarget(null);
      router.refresh();
    } catch (err) {
      toastError(err instanceof Error ? err.message : "Update failed.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <>
      <div className="mb-4 flex justify-end">
        <Button
          variant="primary"
          size="sm"
          onClick={() => setCreating((v) => !v)}
          disabled={orders.length === 0}
        >
          <Plus className="h-4 w-4" /> New shipment
        </Button>
      </div>

      {creating && (
        <form
          onSubmit={submitCreate}
          className="mb-5 grid grid-cols-1 gap-4 rounded-2xl border border-navy-100 bg-white p-5 sm:grid-cols-3"
        >
          <Field label="Order" htmlFor="ship-order">
            <Select
              id="ship-order"
              value={form.orderId}
              onChange={(e) => setForm((p) => ({ ...p, orderId: e.target.value }))}
            >
              <option value="">Select an order…</option>
              {orders.map((order) => (
                <option key={order._id} value={order._id}>
                  {order.orderNumber}
                  {order.customer?.fullName ? ` · ${order.customer.fullName}` : ""}
                </option>
              ))}
            </Select>
          </Field>
          <Field label="Carrier" htmlFor="ship-carrier">
            <Input
              id="ship-carrier"
              value={form.carrier}
              onChange={(e) => setForm((p) => ({ ...p, carrier: e.target.value }))}
              placeholder="e.g. DHL"
            />
          </Field>
          <Field label="Tracking number" htmlFor="ship-tracking" hint="Leave blank to auto-generate.">
            <Input
              id="ship-tracking"
              value={form.trackingNumber}
              onChange={(e) =>
                setForm((p) => ({ ...p, trackingNumber: e.target.value }))
              }
              placeholder="Optional"
            />
          </Field>
          <div className="flex items-center gap-3 sm:col-span-3">
            <Button type="submit" variant="primary" size="sm" loading={saving}>
              Create shipment
            </Button>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => setCreating(false)}
            >
              Cancel
            </Button>
          </div>
        </form>
      )}

      <div className="table-wrap">
        <table className="table">
          <thead>
            <tr>
              <th>Tracking</th>
              <th>Order</th>
              <th>Carrier</th>
              <th>Status</th>
              <th>Updated</th>
              <th className="text-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            {shipments.map((shipment) => (
              <tr key={shipment._id}>
                <td className="font-mono text-xs font-semibold text-navy-900">
                  {shipment.trackingNumber}
                </td>
                <td>
                  <p className="font-medium text-navy-900">
                    {orderLabel(shipment.order)}
                  </p>
                  {customerLabel(shipment.order) && (
                    <p className="text-xs text-navy-400">
                      {customerLabel(shipment.order)}
                    </p>
                  )}
                </td>
                <td>{shipment.carrier}</td>
                <td>
                  <StatusBadge status={shipment.status} />
                </td>
                <td className="whitespace-nowrap text-navy-500">
                  {formatDateTime(shipment.updatedAt)}
                </td>
                <td className="text-right">
                  <button
                    onClick={() => openUpdate(shipment)}
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-brand-red transition hover:text-brand-redDark"
                  >
                    <Truck className="h-3.5 w-3.5" /> Update
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <Modal
        open={Boolean(target)}
        onClose={() => setTarget(null)}
        title="Update shipment"
        description={target?.trackingNumber}
      >
        <form onSubmit={submitUpdate} className="space-y-4">
          <Field label="New status" htmlFor="upd-status">
            <Select
              id="upd-status"
              value={update.status}
              onChange={(e) =>
                setUpdate((p) => ({ ...p, status: e.target.value }))
              }
            >
              {SHIPMENT_STATUSES.map((s) => (
                <option key={s} value={s}>
                  {SHIPMENT_STATUS_LABELS[s] ?? s}
                </option>
              ))}
            </Select>
          </Field>
          <Field label="Location" htmlFor="upd-location">
            <Input
              id="upd-location"
              value={update.location}
              onChange={(e) =>
                setUpdate((p) => ({ ...p, location: e.target.value }))
              }
              placeholder="e.g. Lagos hub"
            />
          </Field>
          <Field label="Note" htmlFor="upd-note">
            <Textarea
              id="upd-note"
              value={update.note}
              onChange={(e) => setUpdate((p) => ({ ...p, note: e.target.value }))}
              className="min-h-[80px]"
              placeholder="Optional update note"
            />
          </Field>

          {target && target.events.length > 0 && (
            <div>
              <h4 className="mb-2 flex items-center gap-1.5 text-sm font-semibold text-navy-900">
                <Package className="h-4 w-4 text-brand-red" /> History
              </h4>
              <ul className="space-y-2 rounded-xl border border-navy-100 p-3">
                {[...target.events].reverse().map((event, index) => (
                  <li key={event._id ?? index} className="text-xs text-navy-600">
                    <span className="font-semibold capitalize">
                      {SHIPMENT_STATUS_LABELS[event.status] ?? event.status}
                    </span>
                    {event.location ? ` · ${event.location}` : ""} ·{" "}
                    {formatDateTime(event.at)}
                    {event.note && (
                      <span className="block text-navy-400">{event.note}</span>
                    )}
                  </li>
                ))}
              </ul>
            </div>
          )}

          <div className="flex justify-end gap-3 pt-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => setTarget(null)}
            >
              Cancel
            </Button>
            <Button type="submit" variant="primary" loading={saving}>
              Save update
            </Button>
          </div>
        </form>
      </Modal>
    </>
  );
}
