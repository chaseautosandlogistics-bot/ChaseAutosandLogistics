"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Save } from "lucide-react";
import { apiFetch } from "@/lib/client";
import { useToast } from "@/components/providers/ToastProvider";
import { Button } from "@/components/ui/Button";
import { Checkbox, Field, Input, Select, Textarea } from "@/components/ui/Form";
import { ImageUploader } from "@/components/admin/ImageUploader";
import { electronicsSchema } from "@/lib/validators";
import { ELECTRONICS_CATEGORIES } from "@/lib/constants";
import type { ElectronicsDTO } from "@/components/admin/types";

interface ElectronicsFormState {
  name: string;
  brand: string;
  category: string;
  price: string;
  discountedPrice: string;
  description: string;
  warranty: string;
  deliveryInfo: string;
  stockQuantity: string;
  availability: string;
  preorderEnabled: boolean;
  preorderDepositPercent: string;
  estimatedDelivery: string;
  featured: boolean;
  published: boolean;
}

const AVAILABILITY = [
  { value: "available", label: "In Stock" },
  { value: "preorder", label: "Preorder" },
  { value: "out_of_stock", label: "Out of Stock" },
];

function initialState(product?: ElectronicsDTO): ElectronicsFormState {
  return {
    name: product?.name ?? "",
    brand: product?.brand ?? "",
    category: product?.category ?? ELECTRONICS_CATEGORIES[0],
    price: product ? String(product.price) : "",
    discountedPrice:
      product?.discountedPrice != null ? String(product.discountedPrice) : "",
    description: product?.description ?? "",
    warranty: product?.warranty ?? "",
    deliveryInfo: product?.deliveryInfo ?? "",
    stockQuantity: product ? String(product.stockQuantity) : "0",
    availability: product?.availability ?? "available",
    preorderEnabled: product?.preorderEnabled ?? false,
    preorderDepositPercent: product
      ? String(product.preorderDepositPercent)
      : "30",
    estimatedDelivery: product?.estimatedDelivery ?? "",
    featured: product?.featured ?? false,
    published: product?.published ?? true,
  };
}

export function ElectronicsForm({ product }: { product?: ElectronicsDTO }) {
  const router = useRouter();
  const { success, error: toastError } = useToast();
  const [state, setState] = useState<ElectronicsFormState>(() =>
    initialState(product)
  );
  const [images, setImages] = useState<string[]>(product?.images ?? []);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState(false);

  function set<K extends keyof ElectronicsFormState>(
    key: K,
    value: ElectronicsFormState[K]
  ) {
    setState((prev) => ({ ...prev, [key]: value }));
  }

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    setErrors({});

    const payload = {
      ...state,
      price: Number(state.price),
      discountedPrice:
        state.discountedPrice.trim() === ""
          ? null
          : Number(state.discountedPrice),
      stockQuantity: Number(state.stockQuantity),
      preorderDepositPercent: Number(state.preorderDepositPercent),
      images: images.map((url) => url.trim()).filter(Boolean),
      warranty: state.warranty.trim() || undefined,
      deliveryInfo: state.deliveryInfo.trim() || undefined,
      estimatedDelivery: state.estimatedDelivery.trim() || undefined,
    };

    const parsed = electronicsSchema.safeParse(payload);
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
      if (product) {
        await apiFetch(`/api/admin/electronics/${product._id}`, {
          method: "PATCH",
          body: JSON.stringify(parsed.data),
        });
        success("Product updated.");
      } else {
        await apiFetch("/api/admin/electronics", {
          method: "POST",
          body: JSON.stringify(parsed.data),
        });
        success("Product created.");
      }
      router.push("/admin/electronics");
      router.refresh();
    } catch (err) {
      toastError(err instanceof Error ? err.message : "Could not save product.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={submit} className="space-y-6">
      <section className="card p-5">
        <h2 className="mb-4 font-display text-base font-bold text-navy-900">
          Product details
        </h2>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Field label="Name" htmlFor="name" error={errors.name}>
            <Input
              id="name"
              value={state.name}
              onChange={(e) => set("name", e.target.value)}
              placeholder="e.g. MacBook Pro 14"
              required
            />
          </Field>
          <Field label="Brand" htmlFor="brand" error={errors.brand}>
            <Input
              id="brand"
              value={state.brand}
              onChange={(e) => set("brand", e.target.value)}
              placeholder="e.g. Apple"
              required
            />
          </Field>
          <Field label="Category" htmlFor="category" error={errors.category}>
            <Select
              id="category"
              value={state.category}
              onChange={(e) => set("category", e.target.value)}
            >
              {ELECTRONICS_CATEGORIES.map((category) => (
                <option key={category} value={category}>
                  {category}
                </option>
              ))}
            </Select>
          </Field>
          <Field label="Warranty" htmlFor="warranty">
            <Input
              id="warranty"
              value={state.warranty}
              onChange={(e) => set("warranty", e.target.value)}
              placeholder="e.g. 1 year warranty"
            />
          </Field>
        </div>
        <div className="mt-4">
          <Field label="Description" htmlFor="description" error={errors.description}>
            <Textarea
              id="description"
              value={state.description}
              onChange={(e) => set("description", e.target.value)}
              placeholder="Describe the product and its key features."
              required
            />
          </Field>
        </div>
        <div className="mt-4">
          <Field label="Delivery info" htmlFor="deliveryInfo">
            <Textarea
              id="deliveryInfo"
              value={state.deliveryInfo}
              onChange={(e) => set("deliveryInfo", e.target.value)}
              placeholder="Dispatch and delivery expectations."
              className="min-h-[90px]"
            />
          </Field>
        </div>
      </section>

      <section className="card p-5">
        <h2 className="mb-4 font-display text-base font-bold text-navy-900">
          Pricing &amp; inventory
        </h2>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <Field label="Price (₦)" htmlFor="price" error={errors.price}>
            <Input
              id="price"
              type="number"
              min={0}
              value={state.price}
              onChange={(e) => set("price", e.target.value)}
              required
            />
          </Field>
          <Field
            label="Discounted price (₦)"
            htmlFor="discountedPrice"
            error={errors.discountedPrice}
            hint="Leave blank if not on discount"
          >
            <Input
              id="discountedPrice"
              type="number"
              min={0}
              value={state.discountedPrice}
              onChange={(e) => set("discountedPrice", e.target.value)}
            />
          </Field>
          <Field label="Availability" htmlFor="availability" error={errors.availability}>
            <Select
              id="availability"
              value={state.availability}
              onChange={(e) => set("availability", e.target.value)}
            >
              {AVAILABILITY.map((item) => (
                <option key={item.value} value={item.value}>
                  {item.label}
                </option>
              ))}
            </Select>
          </Field>
          <Field label="Stock quantity" htmlFor="stockQuantity" error={errors.stockQuantity}>
            <Input
              id="stockQuantity"
              type="number"
              min={0}
              value={state.stockQuantity}
              onChange={(e) => set("stockQuantity", e.target.value)}
            />
          </Field>
          <Field
            label="Preorder deposit (%)"
            htmlFor="preorderDepositPercent"
            error={errors.preorderDepositPercent}
          >
            <Input
              id="preorderDepositPercent"
              type="number"
              min={0}
              max={100}
              value={state.preorderDepositPercent}
              onChange={(e) => set("preorderDepositPercent", e.target.value)}
            />
          </Field>
          <Field label="Estimated delivery" htmlFor="estimatedDelivery">
            <Input
              id="estimatedDelivery"
              value={state.estimatedDelivery}
              onChange={(e) => set("estimatedDelivery", e.target.value)}
              placeholder="e.g. 3–5 days"
            />
          </Field>
        </div>
        <div className="mt-4 flex flex-wrap gap-6">
          <Checkbox
            label="Preorder enabled"
            checked={state.preorderEnabled}
            onChange={(e) => set("preorderEnabled", e.target.checked)}
          />
          <Checkbox
            label="Featured"
            checked={state.featured}
            onChange={(e) => set("featured", e.target.checked)}
          />
          <Checkbox
            label="Published"
            checked={state.published}
            onChange={(e) => set("published", e.target.checked)}
          />
        </div>
      </section>

      <section className="card p-5">
        <h2 className="mb-4 font-display text-base font-bold text-navy-900">
          Images
        </h2>
        <ImageUploader
          images={images}
          onChange={setImages}
          folder="chase-autos-and-logistics/electronics"
        />
      </section>

      <div className="flex justify-end gap-3">
        <Button
          type="button"
          variant="outline"
          onClick={() => router.push("/admin/electronics")}
        >
          Cancel
        </Button>
        <Button type="submit" variant="primary" loading={saving}>
          <Save className="h-4 w-4" />
          {product ? "Save changes" : "Create product"}
        </Button>
      </div>
    </form>
  );
}
