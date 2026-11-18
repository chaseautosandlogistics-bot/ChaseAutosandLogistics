"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Search } from "lucide-react";
import { Button } from "@/components/ui/Button";

export interface FilterField {
  name: string;
  label?: string;
  type: "search" | "select";
  options?: { value: string; label: string }[];
  placeholder?: string;
}

export function AdminFilters({
  basePath,
  fields,
  initialValues,
}: {
  basePath: string;
  fields: FilterField[];
  initialValues: Record<string, string>;
}) {
  const router = useRouter();
  const [values, setValues] = useState<Record<string, string>>(initialValues);

  function submit(event: React.FormEvent) {
    event.preventDefault();
    const params = new URLSearchParams();
    for (const field of fields) {
      const value = values[field.name]?.trim();
      if (value) params.set(field.name, value);
    }
    const qs = params.toString();
    router.push(qs ? `${basePath}?${qs}` : basePath);
  }

  function reset() {
    setValues({});
    router.push(basePath);
  }

  return (
    <form
      onSubmit={submit}
      className="mb-5 flex flex-wrap items-end gap-3 rounded-2xl border border-navy-100 bg-white p-4"
    >
      {fields.map((field) => (
        <div key={field.name} className="min-w-[160px] flex-1">
          {field.label && (
            <label
              htmlFor={`filter-${field.name}`}
              className="mb-1.5 block text-xs font-medium text-navy-500"
            >
              {field.label}
            </label>
          )}
          {field.type === "search" ? (
            <div className="relative">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-navy-300" />
              <input
                id={`filter-${field.name}`}
                className="input pl-9"
                placeholder={field.placeholder || "Search…"}
                value={values[field.name] ?? ""}
                onChange={(event) =>
                  setValues((prev) => ({
                    ...prev,
                    [field.name]: event.target.value,
                  }))
                }
              />
            </div>
          ) : (
            <select
              id={`filter-${field.name}`}
              className="input"
              value={values[field.name] ?? ""}
              onChange={(event) =>
                setValues((prev) => ({
                  ...prev,
                  [field.name]: event.target.value,
                }))
              }
            >
              <option value="">{field.placeholder || "All"}</option>
              {(field.options ?? []).map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          )}
        </div>
      ))}
      <div className="flex items-center gap-2">
        <Button type="submit" variant="navy" size="sm">
          Apply
        </Button>
        <Button type="button" variant="ghost" size="sm" onClick={reset}>
          Reset
        </Button>
      </div>
    </form>
  );
}
