"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useState, type FormEvent } from "react";
import { RotateCcw, Search, SlidersHorizontal } from "lucide-react";
import { Field, Input, Select } from "@/components/ui/Form";
import { CONDITIONS, STATUS_LABELS } from "@/lib/constants";

const AVAILABILITY_OPTIONS = ["available", "preorder", "out_of_stock"] as const;

const SORT_OPTIONS: { value: string; label: string }[] = [
  { value: "newest", label: "Newest first" },
  { value: "price_asc", label: "Price: Low to High" },
  { value: "price_desc", label: "Price: High to Low" },
  { value: "rating", label: "Top rated" },
];

export interface CatalogFiltersProps {
  type: "car" | "electronics";
  categories: { name: string; slug: string }[];
  brands: string[];
}

export function CatalogFilters({
  type,
  categories,
  brands,
}: CatalogFiltersProps) {
  const params = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();

  const [q, setQ] = useState(params.get("q") ?? "");
  const [minPrice, setMinPrice] = useState(params.get("minPrice") ?? "");
  const [maxPrice, setMaxPrice] = useState(params.get("maxPrice") ?? "");

  function commit(mutate: (next: URLSearchParams) => void) {
    const next = new URLSearchParams(params.toString());
    mutate(next);
    next.delete("page");
    const qs = next.toString();
    router.push(qs ? `${pathname}?${qs}` : pathname);
  }

  function update(key: string, value: string) {
    commit((next) => {
      if (value) next.set(key, value);
      else next.delete(key);
    });
  }

  function onSearchSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    commit((next) => {
      if (q.trim()) next.set("q", q.trim());
      else next.delete("q");
      if (minPrice) next.set("minPrice", minPrice);
      else next.delete("minPrice");
      if (maxPrice) next.set("maxPrice", maxPrice);
      else next.delete("maxPrice");
    });
  }

  function clearAll() {
    setQ("");
    setMinPrice("");
    setMaxPrice("");
    router.push(pathname);
  }

  const hasFilters = params.toString().length > 0;

  return (
    <form
      onSubmit={onSearchSubmit}
      className="card p-5 lg:p-6"
      aria-label="Catalog filters"
    >
      <div className="mb-5 flex items-center justify-between gap-3">
        <span className="flex items-center gap-2 text-sm font-semibold text-navy-900">
          <SlidersHorizontal className="h-4 w-4 text-brand-red" />
          Filter results
        </span>
        {hasFilters && (
          <button
            type="button"
            onClick={clearAll}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-brand-red transition hover:text-brand-redDark"
          >
            <RotateCcw className="h-3.5 w-3.5" /> Clear filters
          </button>
        )}
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <Field label="Search" htmlFor="q" className="sm:col-span-2 lg:col-span-3">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-navy-300" />
            <Input
              id="q"
              name="q"
              value={q}
              onChange={(event) => setQ(event.target.value)}
              placeholder={
                type === "car"
                  ? "Search by name, brand or model…"
                  : "Search by name or brand…"
              }
              className="pl-10"
            />
          </div>
        </Field>

        <Field label="Category" htmlFor="category">
          <Select
            id="category"
            value={params.get("category") ?? ""}
            onChange={(event) => update("category", event.target.value)}
          >
            <option value="">All categories</option>
            {categories.map((category) => (
              <option key={category.slug} value={category.name}>
                {category.name}
              </option>
            ))}
          </Select>
        </Field>

        <Field label="Brand" htmlFor="brand">
          <Select
            id="brand"
            value={params.get("brand") ?? ""}
            onChange={(event) => update("brand", event.target.value)}
          >
            <option value="">All brands</option>
            {brands.map((brand) => (
              <option key={brand} value={brand}>
                {brand}
              </option>
            ))}
          </Select>
        </Field>

        {type === "car" && (
          <Field label="Condition" htmlFor="condition">
            <Select
              id="condition"
              value={params.get("condition") ?? ""}
              onChange={(event) => update("condition", event.target.value)}
            >
              <option value="">Any condition</option>
              {CONDITIONS.map((condition) => (
                <option key={condition} value={condition}>
                  {condition}
                </option>
              ))}
            </Select>
          </Field>
        )}

        <Field label="Availability" htmlFor="availability">
          <Select
            id="availability"
            value={params.get("availability") ?? ""}
            onChange={(event) => update("availability", event.target.value)}
          >
            <option value="">Any availability</option>
            {AVAILABILITY_OPTIONS.map((value) => (
              <option key={value} value={value}>
                {STATUS_LABELS[value] || value}
              </option>
            ))}
          </Select>
        </Field>

        <Field label="Min price (₦)" htmlFor="minPrice">
          <Input
            id="minPrice"
            name="minPrice"
            type="number"
            min={0}
            inputMode="numeric"
            value={minPrice}
            onChange={(event) => setMinPrice(event.target.value)}
            placeholder="0"
          />
        </Field>

        <Field label="Max price (₦)" htmlFor="maxPrice">
          <Input
            id="maxPrice"
            name="maxPrice"
            type="number"
            min={0}
            inputMode="numeric"
            value={maxPrice}
            onChange={(event) => setMaxPrice(event.target.value)}
            placeholder="Any"
          />
        </Field>

        <Field label="Sort by" htmlFor="sort">
          <Select
            id="sort"
            value={params.get("sort") ?? "newest"}
            onChange={(event) => update("sort", event.target.value)}
          >
            {SORT_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </Select>
        </Field>
      </div>

      <div className="mt-5 flex justify-end">
        <button type="submit" className="btn-navy w-full sm:w-auto">
          <Search className="h-4 w-4" /> Apply filters
        </button>
      </div>
    </form>
  );
}
