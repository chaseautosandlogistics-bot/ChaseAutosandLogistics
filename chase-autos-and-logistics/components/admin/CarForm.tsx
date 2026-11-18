"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Save } from "lucide-react";
import { apiFetch } from "@/lib/client";
import { useToast } from "@/components/providers/ToastProvider";
import { Button } from "@/components/ui/Button";
import { Checkbox, Field, Input, Select, Textarea } from "@/components/ui/Form";
import { ImageUploader } from "@/components/admin/ImageUploader";
import { carSchema } from "@/lib/validators";
import {
  CAR_CATEGORIES,
  CONDITIONS,
  FUEL_TYPES,
  TRANSMISSIONS,
} from "@/lib/constants";
import type { CarDTO } from "@/components/admin/types";

interface CarFormState {
  name: string;
  brand: string;
  modelName: string;
  year: string;
  category: string;
  price: string;
  discountedPrice: string;
  description: string;
  condition: string;
  mileage: string;
  transmission: string;
  fuelType: string;
  engineCapacity: string;
  colour: string;
  availability: string;
  stockQuantity: string;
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

function initialState(car?: CarDTO): CarFormState {
  return {
    name: car?.name ?? "",
    brand: car?.brand ?? "",
    modelName: car?.modelName ?? "",
    year: car ? String(car.year) : String(new Date().getFullYear()),
    category: car?.category ?? CAR_CATEGORIES[0],
    price: car ? String(car.price) : "",
    discountedPrice:
      car?.discountedPrice != null ? String(car.discountedPrice) : "",
    description: car?.description ?? "",
    condition: car?.condition ?? CONDITIONS[0],
    mileage: car ? String(car.mileage) : "0",
    transmission: car?.transmission ?? TRANSMISSIONS[0],
    fuelType: car?.fuelType ?? FUEL_TYPES[0],
    engineCapacity: car?.engineCapacity ?? "",
    colour: car?.colour ?? "",
    availability: car?.availability ?? "available",
    stockQuantity: car ? String(car.stockQuantity) : "0",
    preorderEnabled: car?.preorderEnabled ?? false,
    preorderDepositPercent: car
      ? String(car.preorderDepositPercent)
      : "30",
    estimatedDelivery: car?.estimatedDelivery ?? "",
    featured: car?.featured ?? false,
    published: car?.published ?? true,
  };
}

export function CarForm({ car }: { car?: CarDTO }) {
  const router = useRouter();
  const { success, error: toastError } = useToast();
  const [state, setState] = useState<CarFormState>(() => initialState(car));
  const [images, setImages] = useState<string[]>(car?.images ?? []);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState(false);

  function set<K extends keyof CarFormState>(key: K, value: CarFormState[K]) {
    setState((prev) => ({ ...prev, [key]: value }));
  }

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    setErrors({});

    const payload = {
      ...state,
      year: Number(state.year),
      price: Number(state.price),
      discountedPrice:
        state.discountedPrice.trim() === ""
          ? null
          : Number(state.discountedPrice),
      mileage: Number(state.mileage),
      stockQuantity: Number(state.stockQuantity),
      preorderDepositPercent: Number(state.preorderDepositPercent),
      images: images.map((url) => url.trim()).filter(Boolean),
      engineCapacity: state.engineCapacity.trim() || undefined,
      colour: state.colour.trim() || undefined,
      estimatedDelivery: state.estimatedDelivery.trim() || undefined,
    };

    const parsed = carSchema.safeParse(payload);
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
      if (car) {
        await apiFetch(`/api/admin/cars/${car._id}`, {
          method: "PATCH",
          body: JSON.stringify(parsed.data),
        });
        success("Vehicle updated.");
      } else {
        await apiFetch("/api/admin/cars", {
          method: "POST",
          body: JSON.stringify(parsed.data),
        });
        success("Vehicle created.");
      }
      router.push("/admin/cars");
      router.refresh();
    } catch (err) {
      toastError(err instanceof Error ? err.message : "Could not save vehicle.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={submit} className="space-y-6">
      <section className="card p-5">
        <h2 className="mb-4 font-display text-base font-bold text-navy-900">
          Basic details
        </h2>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Field label="Name" htmlFor="name" error={errors.name}>
            <Input
              id="name"
              value={state.name}
              onChange={(e) => set("name", e.target.value)}
              placeholder="e.g. Toyota Camry 2023"
              required
            />
          </Field>
          <Field label="Brand" htmlFor="brand" error={errors.brand}>
            <Input
              id="brand"
              value={state.brand}
              onChange={(e) => set("brand", e.target.value)}
              placeholder="e.g. Toyota"
              required
            />
          </Field>
          <Field label="Model" htmlFor="modelName" error={errors.modelName}>
            <Input
              id="modelName"
              value={state.modelName}
              onChange={(e) => set("modelName", e.target.value)}
              placeholder="e.g. Camry"
              required
            />
          </Field>
          <Field label="Year" htmlFor="year" error={errors.year}>
            <Input
              id="year"
              type="number"
              value={state.year}
              onChange={(e) => set("year", e.target.value)}
              required
            />
          </Field>
          <Field label="Category" htmlFor="category" error={errors.category}>
            <Select
              id="category"
              value={state.category}
              onChange={(e) => set("category", e.target.value)}
            >
              {CAR_CATEGORIES.map((category) => (
                <option key={category} value={category}>
                  {category}
                </option>
              ))}
            </Select>
          </Field>
          <Field label="Condition" htmlFor="condition" error={errors.condition}>
            <Select
              id="condition"
              value={state.condition}
              onChange={(e) => set("condition", e.target.value)}
            >
              {CONDITIONS.map((condition) => (
                <option key={condition} value={condition}>
                  {condition}
                </option>
              ))}
            </Select>
          </Field>
        </div>
        <div className="mt-4">
          <Field label="Description" htmlFor="description" error={errors.description}>
            <Textarea
              id="description"
              value={state.description}
              onChange={(e) => set("description", e.target.value)}
              placeholder="Describe the vehicle, its features and condition."
              required
            />
          </Field>
        </div>
      </section>

      <section className="card p-5">
        <h2 className="mb-4 font-display text-base font-bold text-navy-900">
          Specifications
        </h2>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <Field label="Transmission" htmlFor="transmission" error={errors.transmission}>
            <Select
              id="transmission"
              value={state.transmission}
              onChange={(e) => set("transmission", e.target.value)}
            >
              {TRANSMISSIONS.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </Select>
          </Field>
          <Field label="Fuel type" htmlFor="fuelType" error={errors.fuelType}>
            <Select
              id="fuelType"
              value={state.fuelType}
              onChange={(e) => set("fuelType", e.target.value)}
            >
              {FUEL_TYPES.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </Select>
          </Field>
          <Field label="Mileage (km)" htmlFor="mileage" error={errors.mileage}>
            <Input
              id="mileage"
              type="number"
              min={0}
              value={state.mileage}
              onChange={(e) => set("mileage", e.target.value)}
            />
          </Field>
          <Field label="Engine capacity" htmlFor="engineCapacity">
            <Input
              id="engineCapacity"
              value={state.engineCapacity}
              onChange={(e) => set("engineCapacity", e.target.value)}
              placeholder="e.g. 2.5L"
            />
          </Field>
          <Field label="Colour" htmlFor="colour">
            <Input
              id="colour"
              value={state.colour}
              onChange={(e) => set("colour", e.target.value)}
              placeholder="e.g. Pearl White"
            />
          </Field>
          <Field label="Estimated delivery" htmlFor="estimatedDelivery">
            <Input
              id="estimatedDelivery"
              value={state.estimatedDelivery}
              onChange={(e) => set("estimatedDelivery", e.target.value)}
              placeholder="e.g. 4–6 weeks"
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
        <ImageUploader images={images} onChange={setImages} folder="chase-autos-and-logistics/cars" />
      </section>

      <div className="flex justify-end gap-3">
        <Button
          type="button"
          variant="outline"
          onClick={() => router.push("/admin/cars")}
        >
          Cancel
        </Button>
        <Button type="submit" variant="primary" loading={saving}>
          <Save className="h-4 w-4" />
          {car ? "Save changes" : "Create vehicle"}
        </Button>
      </div>
    </form>
  );
}
