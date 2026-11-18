"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Pencil, Plus, Trash2 } from "lucide-react";
import { apiFetch } from "@/lib/client";
import { useToast } from "@/components/providers/ToastProvider";
import { Button } from "@/components/ui/Button";
import { Checkbox, Field, Input, Select, Textarea } from "@/components/ui/Form";
import { Modal, ConfirmDialog } from "@/components/ui/Modal";
import { Badge } from "@/components/ui/Badge";
import { categorySchema } from "@/lib/validators";
import type { CategoryDTO } from "@/components/admin/types";

interface CategoryFormState {
  name: string;
  type: "car" | "electronics";
  description: string;
  image: string;
  isActive: boolean;
  order: string;
}

const emptyForm: CategoryFormState = {
  name: "",
  type: "car",
  description: "",
  image: "",
  isActive: true,
  order: "0",
};

function fromCategory(category: CategoryDTO): CategoryFormState {
  return {
    name: category.name,
    type: category.type,
    description: category.description ?? "",
    image: category.image ?? "",
    isActive: category.isActive,
    order: String(category.order),
  };
}

export function CategoriesManager({
  categories,
}: {
  categories: CategoryDTO[];
}) {
  const router = useRouter();
  const { success, error: toastError } = useToast();
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<CategoryDTO | null>(null);
  const [form, setForm] = useState<CategoryFormState>(emptyForm);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState(false);
  const [target, setTarget] = useState<CategoryDTO | null>(null);
  const [deleting, setDeleting] = useState(false);

  function openCreate() {
    setEditing(null);
    setForm(emptyForm);
    setErrors({});
    setOpen(true);
  }

  function openEdit(category: CategoryDTO) {
    setEditing(category);
    setForm(fromCategory(category));
    setErrors({});
    setOpen(true);
  }

  function set<K extends keyof CategoryFormState>(
    key: K,
    value: CategoryFormState[K]
  ) {
    setForm((prev) => ({ ...prev, [key]: value }));
  }

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    setErrors({});

    const payload = {
      ...form,
      image: form.image.trim(),
      order: Number(form.order),
    };
    const parsed = categorySchema.safeParse(payload);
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
        await apiFetch(`/api/admin/categories/${editing._id}`, {
          method: "PATCH",
          body: JSON.stringify(parsed.data),
        });
        success("Category updated.");
      } else {
        await apiFetch("/api/admin/categories", {
          method: "POST",
          body: JSON.stringify(parsed.data),
        });
        success("Category created.");
      }
      setOpen(false);
      router.refresh();
    } catch (err) {
      toastError(err instanceof Error ? err.message : "Could not save category.");
    } finally {
      setSaving(false);
    }
  }

  async function confirmDelete() {
    if (!target) return;
    setDeleting(true);
    try {
      await apiFetch(`/api/admin/categories/${target._id}`, { method: "DELETE" });
      success("Category deleted.");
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
          <Plus className="h-4 w-4" /> New category
        </Button>
      </div>

      <div className="table-wrap">
        <table className="table">
          <thead>
            <tr>
              <th>Name</th>
              <th>Type</th>
              <th>Order</th>
              <th>Status</th>
              <th className="text-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            {categories.map((category) => (
              <tr key={category._id}>
                <td>
                  <p className="font-semibold text-navy-900">{category.name}</p>
                  {category.description && (
                    <p className="text-xs text-navy-400">
                      {category.description}
                    </p>
                  )}
                </td>
                <td className="capitalize">{category.type}</td>
                <td>{category.order}</td>
                <td>
                  <Badge tone={category.isActive ? "success" : "neutral"}>
                    {category.isActive ? "Active" : "Inactive"}
                  </Badge>
                </td>
                <td>
                  <div className="flex items-center justify-end gap-2">
                    <button
                      onClick={() => openEdit(category)}
                      className="flex h-9 w-9 items-center justify-center rounded-lg border border-navy-200 text-navy-600 transition hover:border-navy-900 hover:text-navy-900"
                      aria-label="Edit"
                    >
                      <Pencil className="h-4 w-4" />
                    </button>
                    <button
                      onClick={() => setTarget(category)}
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
        title={editing ? "Edit category" : "New category"}
        description="Categories group your vehicles and electronics on the storefront."
      >
        <form onSubmit={submit} className="space-y-4">
          <Field label="Name" htmlFor="cat-name" error={errors.name}>
            <Input
              id="cat-name"
              value={form.name}
              onChange={(e) => set("name", e.target.value)}
              required
            />
          </Field>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Field label="Type" htmlFor="cat-type" error={errors.type}>
              <Select
                id="cat-type"
                value={form.type}
                onChange={(e) =>
                  set("type", e.target.value as CategoryFormState["type"])
                }
              >
                <option value="car">Vehicle</option>
                <option value="electronics">Electronics</option>
              </Select>
            </Field>
            <Field label="Display order" htmlFor="cat-order" error={errors.order}>
              <Input
                id="cat-order"
                type="number"
                value={form.order}
                onChange={(e) => set("order", e.target.value)}
              />
            </Field>
          </div>
          <Field label="Image URL" htmlFor="cat-image" error={errors.image}>
            <Input
              id="cat-image"
              value={form.image}
              onChange={(e) => set("image", e.target.value)}
              placeholder="https://…"
            />
          </Field>
          <Field label="Description" htmlFor="cat-description">
            <Textarea
              id="cat-description"
              value={form.description}
              onChange={(e) => set("description", e.target.value)}
              className="min-h-[90px]"
            />
          </Field>
          <Checkbox
            label="Active"
            checked={form.isActive}
            onChange={(e) => set("isActive", e.target.checked)}
          />
          <div className="flex justify-end gap-3 pt-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => setOpen(false)}
            >
              Cancel
            </Button>
            <Button type="submit" variant="primary" loading={saving}>
              {editing ? "Save changes" : "Create category"}
            </Button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={Boolean(target)}
        title="Delete category"
        message={`Delete "${target?.name ?? ""}"? Products keep their category label but the category will be removed.`}
        confirmLabel="Delete"
        loading={deleting}
        onConfirm={confirmDelete}
        onCancel={() => setTarget(null)}
      />
    </>
  );
}
