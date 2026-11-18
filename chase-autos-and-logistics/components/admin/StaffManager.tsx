"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Pencil, Plus, Trash2 } from "lucide-react";
import { apiFetch } from "@/lib/client";
import { useToast } from "@/components/providers/ToastProvider";
import { Button } from "@/components/ui/Button";
import { Field, Input, Select } from "@/components/ui/Form";
import { Modal, ConfirmDialog } from "@/components/ui/Modal";
import { Badge } from "@/components/ui/Badge";
import {
  PERMISSIONS,
  ROLE_LABELS,
  STAFF_ROLES,
  type Role,
} from "@/lib/constants";
import { staffSchema } from "@/lib/validators";
import { cn, formatDate } from "@/lib/utils";
import type { StaffDTO } from "@/components/admin/types";

const PERMISSION_OPTIONS: { value: string; label: string }[] = [
  { value: PERMISSIONS.DASHBOARD, label: "Dashboard" },
  { value: PERMISSIONS.CARS, label: "Vehicles" },
  { value: PERMISSIONS.ELECTRONICS, label: "Electronics" },
  { value: PERMISSIONS.CATEGORIES, label: "Categories" },
  { value: PERMISSIONS.ORDERS, label: "Orders & Coupons" },
  { value: PERMISSIONS.PREORDERS, label: "Preorders" },
  { value: PERMISSIONS.CUSTOMERS, label: "Customers" },
  { value: PERMISSIONS.PAYMENTS, label: "Payments" },
  { value: PERMISSIONS.SHIPMENTS, label: "Shipments" },
  { value: PERMISSIONS.TICKETS, label: "Support Tickets" },
  { value: PERMISSIONS.REVIEWS, label: "Reviews" },
  { value: PERMISSIONS.CONTENT, label: "Content" },
  { value: PERMISSIONS.NOTIFICATIONS, label: "Notifications" },
  { value: PERMISSIONS.STAFF, label: "Staff" },
  { value: PERMISSIONS.SETTINGS, label: "Settings" },
  { value: PERMISSIONS.REPORTS, label: "Reports" },
  { value: PERMISSIONS.ACTIVITY, label: "Activity Log" },
];

interface StaffFormState {
  fullName: string;
  email: string;
  phone: string;
  role: string;
  password: string;
  permissions: string[];
  status: "active" | "suspended";
}

const emptyForm: StaffFormState = {
  fullName: "",
  email: "",
  phone: "",
  role: STAFF_ROLES[0],
  password: "",
  permissions: [],
  status: "active",
};

function fromStaff(staff: StaffDTO): StaffFormState {
  return {
    fullName: staff.fullName,
    email: staff.email,
    phone: staff.phone,
    role: staff.role,
    password: "",
    permissions: staff.permissions ?? [],
    status: staff.status === "suspended" ? "suspended" : "active",
  };
}

export function StaffManager({ staff }: { staff: StaffDTO[] }) {
  const router = useRouter();
  const { success, error: toastError } = useToast();
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<StaffDTO | null>(null);
  const [form, setForm] = useState<StaffFormState>(emptyForm);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState(false);
  const [target, setTarget] = useState<StaffDTO | null>(null);
  const [deleting, setDeleting] = useState(false);

  function openCreate() {
    setEditing(null);
    setForm(emptyForm);
    setErrors({});
    setOpen(true);
  }

  function openEdit(member: StaffDTO) {
    setEditing(member);
    setForm(fromStaff(member));
    setErrors({});
    setOpen(true);
  }

  function set<K extends keyof StaffFormState>(key: K, value: StaffFormState[K]) {
    setForm((prev) => ({ ...prev, [key]: value }));
  }

  function togglePermission(permission: string, checked: boolean) {
    setForm((prev) => ({
      ...prev,
      permissions: checked
        ? [...prev.permissions, permission]
        : prev.permissions.filter((p) => p !== permission),
    }));
  }

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    setErrors({});

    if (!editing && !form.password) {
      setErrors({ password: "A password is required for new staff accounts." });
      toastError("A password is required for new staff accounts.");
      return;
    }

    const payload = {
      fullName: form.fullName.trim(),
      email: form.email.trim(),
      phone: form.phone.trim(),
      role: form.role,
      password: form.password || undefined,
      permissions: form.permissions,
      status: form.status,
    };

    const parsed = staffSchema.safeParse(payload);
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
        await apiFetch(`/api/admin/staff/${editing._id}`, {
          method: "PATCH",
          body: JSON.stringify(parsed.data),
        });
        success("Staff account updated.");
      } else {
        await apiFetch("/api/admin/staff", {
          method: "POST",
          body: JSON.stringify(parsed.data),
        });
        success("Staff account created.");
      }
      setOpen(false);
      router.refresh();
    } catch (err) {
      toastError(err instanceof Error ? err.message : "Could not save account.");
    } finally {
      setSaving(false);
    }
  }

  async function confirmDelete() {
    if (!target) return;
    setDeleting(true);
    try {
      await apiFetch(`/api/admin/staff/${target._id}`, { method: "DELETE" });
      success("Staff account deleted.");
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
          <Plus className="h-4 w-4" /> New staff account
        </Button>
      </div>

      <div className="table-wrap">
        <table className="table">
          <thead>
            <tr>
              <th>Name</th>
              <th>Role</th>
              <th>Status</th>
              <th>Last login</th>
              <th className="text-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            {staff.map((member) => (
              <tr key={member._id}>
                <td>
                  <p className="font-semibold text-navy-900">{member.fullName}</p>
                  <p className="text-xs text-navy-400">
                    {member.email} · {member.phone}
                  </p>
                </td>
                <td>{ROLE_LABELS[member.role as Role] ?? member.role}</td>
                <td>
                  <Badge
                    tone={member.status === "suspended" ? "danger" : "success"}
                  >
                    {member.status}
                  </Badge>
                </td>
                <td className="whitespace-nowrap text-navy-500">
                  {member.lastLogin ? formatDate(member.lastLogin) : "Never"}
                </td>
                <td>
                  <div className="flex items-center justify-end gap-2">
                    <button
                      onClick={() => openEdit(member)}
                      className="flex h-9 w-9 items-center justify-center rounded-lg border border-navy-200 text-navy-600 transition hover:border-navy-900 hover:text-navy-900"
                      aria-label="Edit"
                    >
                      <Pencil className="h-4 w-4" />
                    </button>
                    <button
                      onClick={() => setTarget(member)}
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
        title={editing ? "Edit staff account" : "New staff account"}
        description="Staff can access only the modules their role or permissions allow."
        size="lg"
      >
        <form onSubmit={submit} className="space-y-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Field label="Full name" htmlFor="stf-name" error={errors.fullName}>
              <Input
                id="stf-name"
                value={form.fullName}
                onChange={(e) => set("fullName", e.target.value)}
                required
              />
            </Field>
            <Field label="Email" htmlFor="stf-email" error={errors.email}>
              <Input
                id="stf-email"
                type="email"
                value={form.email}
                onChange={(e) => set("email", e.target.value)}
                required
              />
            </Field>
            <Field label="Phone" htmlFor="stf-phone" error={errors.phone}>
              <Input
                id="stf-phone"
                value={form.phone}
                onChange={(e) => set("phone", e.target.value)}
                required
              />
            </Field>
            <Field label="Role" htmlFor="stf-role" error={errors.role}>
              <Select
                id="stf-role"
                value={form.role}
                onChange={(e) => set("role", e.target.value)}
              >
                {STAFF_ROLES.map((role) => (
                  <option key={role} value={role}>
                    {ROLE_LABELS[role]}
                  </option>
                ))}
              </Select>
            </Field>
            <Field
              label={editing ? "New password (optional)" : "Password"}
              htmlFor="stf-password"
              error={errors.password}
              hint={editing ? "Leave blank to keep the current password." : undefined}
            >
              <Input
                id="stf-password"
                type="password"
                value={form.password}
                onChange={(e) => set("password", e.target.value)}
                placeholder={editing ? "••••••••" : ""}
              />
            </Field>
            <Field label="Status" htmlFor="stf-status" error={errors.status}>
              <Select
                id="stf-status"
                value={form.status}
                onChange={(e) =>
                  set("status", e.target.value as StaffFormState["status"])
                }
              >
                <option value="active">Active</option>
                <option value="suspended">Suspended</option>
              </Select>
            </Field>
          </div>

          <div>
            <p className="label">Custom permissions (optional)</p>
            <p className="mb-3 text-xs text-navy-400">
              Leave all unchecked to use the role&apos;s default permissions.
            </p>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
              {PERMISSION_OPTIONS.map((option) => {
                const checked = form.permissions.includes(option.value);
                return (
                  <label
                    key={option.value}
                    className={cn(
                      "flex cursor-pointer items-center gap-2 rounded-xl border p-2.5 text-xs font-medium transition",
                      checked
                        ? "border-navy-900 bg-navy-50 text-navy-900"
                        : "border-navy-200 text-navy-600"
                    )}
                  >
                    <input
                      type="checkbox"
                      className="h-4 w-4 rounded border-navy-300 text-brand-red focus:ring-brand-red"
                      checked={checked}
                      onChange={(e) =>
                        togglePermission(option.value, e.target.checked)
                      }
                    />
                    {option.label}
                  </label>
                );
              })}
            </div>
          </div>

          <div className="flex justify-end gap-3 pt-2">
            <Button type="button" variant="outline" onClick={() => setOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="primary" loading={saving}>
              {editing ? "Save changes" : "Create account"}
            </Button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={Boolean(target)}
        title="Delete staff account"
        message={`Delete "${target?.fullName ?? ""}"? They will immediately lose access to the admin console.`}
        confirmLabel="Delete"
        loading={deleting}
        onConfirm={confirmDelete}
        onCancel={() => setTarget(null)}
      />
    </>
  );
}
