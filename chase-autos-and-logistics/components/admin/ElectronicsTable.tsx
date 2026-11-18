"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Pencil, Plus, Star, Trash2 } from "lucide-react";
import { apiFetch } from "@/lib/client";
import { useToast } from "@/components/providers/ToastProvider";
import { Button } from "@/components/ui/Button";
import { StatusBadge } from "@/components/ui/Badge";
import { SafeImage } from "@/components/ui/SafeImage";
import { ConfirmDialog } from "@/components/ui/Modal";
import { cn, formatNaira, formatNumber } from "@/lib/utils";
import type { ElectronicsDTO } from "@/components/admin/types";

export function ElectronicsTable({ products }: { products: ElectronicsDTO[] }) {
  const router = useRouter();
  const { success, error: toastError } = useToast();
  const [target, setTarget] = useState<ElectronicsDTO | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [busyId, setBusyId] = useState<string | null>(null);

  async function toggle(product: ElectronicsDTO, field: "published" | "featured") {
    setBusyId(product._id);
    try {
      await apiFetch(`/api/admin/electronics/${product._id}`, {
        method: "PATCH",
        body: JSON.stringify({ [field]: !product[field] }),
      });
      success(field === "published" ? "Visibility updated." : "Featured updated.");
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
      await apiFetch(`/api/admin/electronics/${target._id}`, { method: "DELETE" });
      success("Product deleted.");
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
      <div className="table-wrap">
        <table className="table">
          <thead>
            <tr>
              <th>Product</th>
              <th>Category</th>
              <th>Price</th>
              <th>Stock</th>
              <th>Availability</th>
              <th>Visibility</th>
              <th className="text-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            {products.map((product) => (
              <tr key={product._id}>
                <td>
                  <div className="flex items-center gap-3">
                    <SafeImage
                      src={product.images?.[0]}
                      alt={product.name}
                      className="h-11 w-11 shrink-0 rounded-lg"
                    />
                    <div className="min-w-0">
                      <p className="truncate font-semibold text-navy-900">
                        {product.name}
                      </p>
                      <p className="text-xs text-navy-400">{product.brand}</p>
                    </div>
                  </div>
                </td>
                <td>{product.category}</td>
                <td className="whitespace-nowrap">
                  <span className="font-medium text-navy-900">
                    {formatNaira(product.discountedPrice ?? product.price)}
                  </span>
                  {product.discountedPrice ? (
                    <span className="ml-2 text-xs text-navy-400 line-through">
                      {formatNaira(product.price)}
                    </span>
                  ) : null}
                </td>
                <td>{formatNumber(product.stockQuantity)}</td>
                <td>
                  <StatusBadge status={product.availability} />
                </td>
                <td>
                  <div className="flex flex-col gap-1.5">
                    <button
                      onClick={() => toggle(product, "published")}
                      disabled={busyId === product._id}
                      className={cn(
                        "w-fit rounded-full px-2.5 py-1 text-xs font-semibold transition",
                        product.published
                          ? "bg-emerald-100 text-emerald-700"
                          : "bg-navy-100 text-navy-500"
                      )}
                    >
                      {product.published ? "Published" : "Draft"}
                    </button>
                    <button
                      onClick={() => toggle(product, "featured")}
                      disabled={busyId === product._id}
                      className={cn(
                        "flex w-fit items-center gap-1 rounded-full px-2.5 py-1 text-xs font-semibold transition",
                        product.featured
                          ? "bg-amber-100 text-amber-700"
                          : "bg-navy-100 text-navy-500"
                      )}
                    >
                      <Star
                        className={cn(
                          "h-3 w-3",
                          product.featured && "fill-amber-500 text-amber-500"
                        )}
                      />
                      {product.featured ? "Featured" : "Standard"}
                    </button>
                  </div>
                </td>
                <td>
                  <div className="flex items-center justify-end gap-2">
                    <Link
                      href={`/admin/electronics/${product._id}/edit`}
                      className="flex h-9 w-9 items-center justify-center rounded-lg border border-navy-200 text-navy-600 transition hover:border-navy-900 hover:text-navy-900"
                      aria-label="Edit"
                    >
                      <Pencil className="h-4 w-4" />
                    </Link>
                    <button
                      onClick={() => setTarget(product)}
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

      <ConfirmDialog
        open={Boolean(target)}
        title="Delete product"
        message={`Are you sure you want to delete "${target?.name ?? ""}"? This action cannot be undone.`}
        confirmLabel="Delete"
        loading={deleting}
        onConfirm={confirmDelete}
        onCancel={() => setTarget(null)}
      />
    </>
  );
}

export function NewElectronicsButton() {
  return (
    <Button href="/admin/electronics/new" variant="primary" size="sm">
      <Plus className="h-4 w-4" /> New product
    </Button>
  );
}
