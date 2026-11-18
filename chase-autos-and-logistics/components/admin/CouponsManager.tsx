"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Pencil, Plus, Trash2 } from "lucide-react";
import { apiFetch } from "@/lib/client";
import { useToast } from "@/components/providers/ToastProvider";
import { Button } from "@/components/ui/Button";
import { Checkbox, Field, Input, Select } from "@/components/ui/Form";
import { Modal, ConfirmDialog } from "@/components/ui/Modal";
import { Badge } from "@/components/ui/Badge";
import { couponSchema } from "@/lib/validators";
import { cn, formatDate, formatNaira, formatNumber } from "@/lib/utils";
import type { CouponDTO } from "@/components/admin/types";

interface CouponFormState {
  code: string;
  type: "percentage" | "fixed";
  value: string;
  minOrder: string;
  maxDiscount: string;
  usageLimit: string;
  appliesTo: "all" | "car" | "electronics";
  active: boolean;
  expiresAt: string;
}

const emptyForm: CouponFormState = {
  code: "",
  type: "percentage",
  value: "",
  minOrder: "0",
  maxDiscount: "",
  usageLimit: "",
  appliesTo: "all",
  active: true,
  expiresAt: "",
};

function fromCoupon(coupon: CouponDTO): CouponFormState {
  return {
    code: coupon.code,
    type: coupon.type,
    value: String(coupon.value),
    minOrder: String(coupon.minOrder),
    maxDiscount: coupon.maxDiscount != null ? String(coupon.maxDiscount) : "",
    usageLimit: coupon.usageLimit != null ? String(coupon.usageLimit) : "",
    appliesTo: coupon.appliesTo,
    active: coupon.active,
    expiresAt: coupon.expiresAt ? coupon.expiresAt.slice(0, 10) : "",
  };
}

const APPLIES_LABELS: Record<string, string> = {
  all: "All products",
  car: "Vehicles only",
  electronics: "Electronics only",
};

export function CouponsManager({ coupons }: { coupons: CouponDTO[] }) {
  const router = useRouter();
  const { success, error: toastError } = useToast();
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<CouponDTO | null>(null);
  const [form, setForm] = useState<CouponFormState>(emptyForm);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState(false);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [target, setTarget] = useState<CouponDTO | null>(null);
  const [deleting, setDeleting] = useState(false);

  function openCreate() {
    setEditing(null);
    setForm(emptyForm);
    setErrors({});
    setOpen(true);
  }

  function openEdit(coupon: CouponDTO) {
    setEditing(coupon);
    setForm(fromCoupon(coupon));
    setErrors({});
    setOpen(true);
  }

  function set<K extends keyof CouponFormState>(
    key: K,
    value: CouponFormState[K]
  ) {
    setForm((prev) => ({ ...prev, [key]: value }));
  }

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    setErrors({});

    const payload = {
      code: form.code.trim(),
      type: form.type,
      value: Number(form.value || 0),
      minOrder: Number(form.minOrder || 0),
      maxDiscount: form.maxDiscount ? Number(form.maxDiscount) : null,
      usageLimit: form.usageLimit ? Number(form.usageLimit) : null,
      appliesTo: form.appliesTo,
      active: form.active,
      expiresAt: form.expiresAt
        ? new Date(form.expiresAt).toISOString()
        : null,
    };

    const parsed = couponSchema.safeParse(payload);
    if (!parsed.success) {
      const fieldErrors: Record<string, string> = {};
      for (const issue of parsed.error.issues) {
        const key = String(issue.path[0] ?? "");
        if (key && !fieldErrors[key]) fieldErrors[key] = issue.message;
      }
      setErrors(fieldErrors);
      toastError(parsed.error.issues[0]?.message || "Please check the form.");
      return;
    }

    setSaving(true);
    try {
      if (editing) {
        await apiFetch(`/api/admin/coupons/${editing._id}`, {
          method: "PATCH",
          body: JSON.stringify(parsed.data),
        });
        success("Coupon updated.");
      } else {
        await apiFetch("/api/admin/coupons", {
          method: "POST",
          body: JSON.stringify(parsed.data),
        });
        success("Coupon created.");
      }
      setOpen(false);
      router.refresh();
    } catch (err) {
      toastError(err instanceof Error ? err.message : "Could not save coupon.");
    } finally {
      setSaving(false);
    }
  }

  async function toggleActive(coupon: CouponDTO) {
    setBusyId(coupon._id);
    try {
      await apiFetch(`/api/admin/coupons/${coupon._id}`, {
        method: "PATCH",
        body: JSON.stringify({ active: !coupon.active }),
      });
      success(coupon.active ? "Coupon disabled." : "Coupon enabled.");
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
      await apiFetch(`/api/admin/coupons/${target._id}`, { method: "DELETE" });
      success("Coupon deleted.");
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
      <div className="mb-4 flex justify-end">
        <Button variant="primary" size="sm" onClick={openCreate}>
          <Plus className="h-4 w-4" /> New coupon
        </Button>
      </div>

      <div className="table-wrap">
        <table className="table">
          <thead>
            <tr>
              <th>Code</th>
              <th>Discount</th>
              <th>Min order</th>
              <th>Applies to</th>
              <th>Usage</th>
              <th>Expires</th>
              <th>Status</th>
              <th className="text-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            {coupons.map((coupon) => (
              <tr key={coupon._id}>
                <td className="font-mono text-sm font-semibold text-navy-900">
                  {coupon.code}
                </td>
                <td className="whitespace-nowrap">
                  {coupon.type === "percentage"
                    ? `${coupon.value}%`
                    : formatNaira(coupon.value)}
                </td>
                <td className="whitespace-nowrap">
                  {coupon.minOrder > 0 ? formatNaira(coupon.minOrder) : "—"}
                </td>
                <td>{APPLIES_LABELS[coupon.appliesTo] ?? coupon.appliesTo}</td>
                <td className="whitespace-nowrap">
                  {formatNumber(coupon.usedCount)}
                  {coupon.usageLimit != null ? ` / ${coupon.usageLimit}` : ""}
                </td>
                <td className="whitespace-nowrap text-navy-500">
                  {coupon.expiresAt ? formatDate(coupon.expiresAt) : "No expiry"}
                </td>
                <td>
                  <button
                    onClick={() => toggleActive(coupon)}
                    disabled={busyId === coupon._id}
                    className={cn(
                      "rounded-full px-2.5 py-1 text-xs font-semibold transition disabled:opacity-50",
                      coupon.active
                        ? "bg-emerald-100 text-emerald-700"
                        : "bg-navy-100 text-navy-500"
                    )}
                  >
                    {coupon.active ? "Active" : "Disabled"}
                  </button>
                </td>
                <td>
                  <div className="flex items-center justify-end gap-2">
                    <button
                      onClick={() => openEdit(coupon)}
                      className="flex h-9 w-9 items-center justify-center rounded-lg border border-navy-200 text-navy-600 transition hover:border-navy-900 hover:text-navy-900"
                      aria-label="Edit"
                    >
                      <Pencil className="h-4 w-4" />
                    </button>
                    <button
                      onClick={() => setTarget(coupon)}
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

      <Modal
        open={open}
        onClose={() => setOpen(false)}
        title={editing ? "Edit coupon" : "New coupon"}
        description="Discount codes customers can redeem at checkout."
      >
        <form onSubmit={submit} className="space-y-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Field label="Code" htmlFor="cpn-code" error={errors.code}>
              <Input
                id="cpn-code"
                value={form.code}
                onChange={(e) => set("code", e.target.value.toUpperCase())}
                placeholder="e.g. SAVE10"
                required
              />
            </Field>
            <Field label="Type" htmlFor="cpn-type" error={errors.type}>
              <Select
                id="cpn-type"
                value={form.type}
                onChange={(e) =>
                  set("type", e.target.value as CouponFormState["type"])
                }
              >
                <option value="percentage">Percentage</option>
                <option value="fixed">Fixed amount</option>
              </Select>
            </Field>
            <Field
              label={form.type === "percentage" ? "Value (%)" : "Value (₦)"}
              htmlFor="cpn-value"
              error={errors.value}
            >
              <Input
                id="cpn-value"
                type="number"
                value={form.value}
                onChange={(e) => set("value", e.target.value)}
                required
              />
            </Field>
            <Field label="Minimum order (₦)" htmlFor="cpn-min" error={errors.minOrder}>
              <Input
                id="cpn-min"
                type="number"
                value={form.minOrder}
                onChange={(e) => set("minOrder", e.target.value)}
              />
            </Field>
            <Field label="Max discount (₦)" htmlFor="cpn-max" error={errors.maxDiscount}>
              <Input
                id="cpn-max"
                type="number"
                value={form.maxDiscount}
                onChange={(e) => set("maxDiscount", e.target.value)}
                placeholder="Optional"
              />
            </Field>
            <Field label="Usage limit" htmlFor="cpn-limit" error={errors.usageLimit}>
              <Input
                id="cpn-limit"
                type="number"
                value={form.usageLimit}
                onChange={(e) => set("usageLimit", e.target.value)}
                placeholder="Unlimited"
              />
            </Field>
            <Field label="Applies to" htmlFor="cpn-applies" error={errors.appliesTo}>
              <Select
                id="cpn-applies"
                value={form.appliesTo}
                onChange={(e) =>
                  set(
                    "appliesTo",
                    e.target.value as CouponFormState["appliesTo"]
                  )
                }
              >
                <option value="all">All products</option>
                <option value="car">Vehicles only</option>
                <option value="electronics">Electronics only</option>
              </Select>
            </Field>
            <Field label="Expires on" htmlFor="cpn-expires" error={errors.expiresAt}>
              <Input
                id="cpn-expires"
                type="date"
                value={form.expiresAt}
                onChange={(e) => set("expiresAt", e.target.value)}
              />
            </Field>
          </div>
          <Checkbox
            label="Active"
            checked={form.active}
            onChange={(e) => set("active", e.target.checked)}
          />
          <div className="flex justify-end gap-3 pt-2">
            <Button type="button" variant="outline" onClick={() => setOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="primary" loading={saving}>
              {editing ? "Save changes" : "Create coupon"}
            </Button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={Boolean(target)}
        title="Delete coupon"
        message={`Delete coupon "${target?.code ?? ""}"? This cannot be undone.`}
        confirmLabel="Delete"
        loading={deleting}
        onConfirm={confirmDelete}
        onCancel={() => setTarget(null)}
      />
    </>
  );
}
