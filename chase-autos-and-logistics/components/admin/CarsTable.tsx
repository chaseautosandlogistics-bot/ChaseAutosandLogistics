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
import type { CarDTO } from "@/components/admin/types";

export function CarsTable({ cars }: { cars: CarDTO[] }) {
  const router = useRouter();
  const { success, error: toastError } = useToast();
  const [target, setTarget] = useState<CarDTO | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [busyId, setBusyId] = useState<string | null>(null);

  async function toggle(car: CarDTO, field: "published" | "featured") {
    setBusyId(car._id);
    try {
      await apiFetch(`/api/admin/cars/${car._id}`, {
        method: "PATCH",
        body: JSON.stringify({ [field]: !car[field] }),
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
      await apiFetch(`/api/admin/cars/${target._id}`, { method: "DELETE" });
      success("Vehicle deleted.");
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
              <th>Vehicle</th>
              <th>Category</th>
              <th>Price</th>
              <th>Stock</th>
              <th>Availability</th>
              <th>Visibility</th>
              <th className="text-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            {cars.map((car) => (
              <tr key={car._id}>
                <td>
                  <div className="flex items-center gap-3">
                    <SafeImage
                      src={car.images?.[0]}
                      alt={car.name}
                      className="h-11 w-14 shrink-0 rounded-lg"
                    />
                    <div className="min-w-0">
                      <p className="truncate font-semibold text-navy-900">
                        {car.name}
                      </p>
                      <p className="text-xs text-navy-400">
                        {car.brand} · {car.year} · {car.modelName}
                      </p>
                    </div>
                  </div>
                </td>
                <td>{car.category}</td>
                <td className="whitespace-nowrap">
                  <span className="font-medium text-navy-900">
                    {formatNaira(car.discountedPrice ?? car.price)}
                  </span>
                  {car.discountedPrice ? (
                    <span className="ml-2 text-xs text-navy-400 line-through">
                      {formatNaira(car.price)}
                    </span>
                  ) : null}
                </td>
                <td>{formatNumber(car.stockQuantity)}</td>
                <td>
                  <StatusBadge status={car.availability} />
                </td>
                <td>
                  <div className="flex flex-col gap-1.5">
                    <button
                      onClick={() => toggle(car, "published")}
                      disabled={busyId === car._id}
                      className={cn(
                        "w-fit rounded-full px-2.5 py-1 text-xs font-semibold transition",
                        car.published
                          ? "bg-emerald-100 text-emerald-700"
                          : "bg-navy-100 text-navy-500"
                      )}
                    >
                      {car.published ? "Published" : "Draft"}
                    </button>
                    <button
                      onClick={() => toggle(car, "featured")}
                      disabled={busyId === car._id}
                      className={cn(
                        "flex w-fit items-center gap-1 rounded-full px-2.5 py-1 text-xs font-semibold transition",
                        car.featured
                          ? "bg-amber-100 text-amber-700"
                          : "bg-navy-100 text-navy-500"
                      )}
                    >
                      <Star
                        className={cn(
                          "h-3 w-3",
                          car.featured && "fill-amber-500 text-amber-500"
                        )}
                      />
                      {car.featured ? "Featured" : "Standard"}
                    </button>
                  </div>
                </td>
                <td>
                  <div className="flex items-center justify-end gap-2">
                    <Link
                      href={`/admin/cars/${car._id}/edit`}
                      className="flex h-9 w-9 items-center justify-center rounded-lg border border-navy-200 text-navy-600 transition hover:border-navy-900 hover:text-navy-900"
                      aria-label="Edit"
                    >
                      <Pencil className="h-4 w-4" />
                    </Link>
                    <button
                      onClick={() => setTarget(car)}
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
        title="Delete vehicle"
        message={`Are you sure you want to delete "${target?.name ?? ""}"? This action cannot be undone.`}
        confirmLabel="Delete"
        loading={deleting}
        onConfirm={confirmDelete}
        onCancel={() => setTarget(null)}
      />
    </>
  );
}

export function NewCarButton() {
  return (
    <Button href="/admin/cars/new" variant="primary" size="sm">
      <Plus className="h-4 w-4" /> New vehicle
    </Button>
  );
}
