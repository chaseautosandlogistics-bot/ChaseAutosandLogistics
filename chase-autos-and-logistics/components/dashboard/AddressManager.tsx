"use client";

import { useState } from "react";
import { MapPin, Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/Pagination";
import { Field, Input, Checkbox } from "@/components/ui/Form";
import { useToast } from "@/components/providers/ToastProvider";
import { apiFetch } from "@/lib/client";
import type { AddressDTO } from "@/types";

const EMPTY_FORM: AddressDTO = {
  label: "",
  street: "",
  city: "",
  state: "",
  country: "Nigeria",
  postalCode: "",
  isDefault: false,
};

export function AddressManager({
  initialAddresses,
}: {
  initialAddresses: AddressDTO[];
}) {
  const [addresses, setAddresses] = useState<AddressDTO[]>(initialAddresses);
  const [form, setForm] = useState<AddressDTO>(EMPTY_FORM);
  const [adding, setAdding] = useState(false);
  const [busyId, setBusyId] = useState<string | null>(null);
  const toast = useToast();

  function update<K extends keyof AddressDTO>(key: K, value: AddressDTO[K]) {
    setForm((prev) => ({ ...prev, [key]: value }));
  }

  async function addAddress() {
    if (form.street.trim().length < 3 || form.city.trim().length < 2) {
      toast.error("Please enter a valid street and city.");
      return;
    }
    setAdding(true);
    try {
      const result = await apiFetch<{ addresses: AddressDTO[] }>(
        "/api/profile/addresses",
        {
          method: "POST",
          body: JSON.stringify({
            label: form.label || undefined,
            street: form.street,
            city: form.city,
            state: form.state,
            country: form.country || "Nigeria",
            postalCode: form.postalCode || undefined,
            isDefault: form.isDefault,
          }),
        }
      );
      setAddresses(result.addresses);
      setForm(EMPTY_FORM);
      toast.success("Address added.");
    } catch (error) {
      toast.error((error as Error).message);
    } finally {
      setAdding(false);
    }
  }

  async function removeAddress(id: string) {
    setBusyId(id);
    try {
      const result = await apiFetch<{ addresses: AddressDTO[] }>(
        `/api/profile/addresses?id=${encodeURIComponent(id)}`,
        { method: "DELETE" }
      );
      setAddresses(result.addresses);
      toast.success("Address removed.");
    } catch (error) {
      toast.error((error as Error).message);
    } finally {
      setBusyId(null);
    }
  }

  return (
    <section className="card p-6">
      <h2 className="font-display text-lg font-bold text-navy-900">
        Delivery addresses
      </h2>

      {addresses.length === 0 ? (
        <div className="mt-5">
          <EmptyState
            title="No saved addresses"
            message="Add an address to speed up checkout."
            icon={MapPin}
          />
        </div>
      ) : (
        <ul className="mt-5 grid gap-3 sm:grid-cols-2">
          {addresses.map((address) => (
            <li
              key={address._id}
              className="relative rounded-xl border border-navy-100 p-4"
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  {address.label && (
                    <p className="text-xs font-semibold uppercase tracking-wide text-navy-400">
                      {address.label}
                    </p>
                  )}
                  <p className="mt-0.5 text-sm font-medium text-navy-900">
                    {address.street}
                  </p>
                  <p className="text-sm text-navy-500">
                    {[address.city, address.state, address.country]
                      .filter(Boolean)
                      .join(", ")}
                    {address.postalCode ? ` ${address.postalCode}` : ""}
                  </p>
                </div>
                {address._id && (
                  <button
                    type="button"
                    onClick={() => removeAddress(address._id as string)}
                    disabled={busyId === address._id}
                    className="rounded-lg p-1.5 text-navy-400 transition hover:bg-red-50 hover:text-brand-red disabled:opacity-50"
                    aria-label="Delete address"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                )}
              </div>
              {address.isDefault && (
                <span className="badge mt-3 bg-navy-100 text-navy-700">
                  Default
                </span>
              )}
            </li>
          ))}
        </ul>
      )}

      <div className="mt-6 border-t border-navy-100 pt-6">
        <h3 className="flex items-center gap-2 text-sm font-semibold text-navy-900">
          <Plus className="h-4 w-4" /> Add a new address
        </h3>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <Field label="Label (optional)" htmlFor="address-label">
            <Input
              id="address-label"
              value={form.label ?? ""}
              onChange={(event) => update("label", event.target.value)}
              placeholder="Home, Office..."
            />
          </Field>
          <Field label="Street address" htmlFor="address-street">
            <Input
              id="address-street"
              value={form.street}
              onChange={(event) => update("street", event.target.value)}
            />
          </Field>
          <Field label="City" htmlFor="address-city">
            <Input
              id="address-city"
              value={form.city}
              onChange={(event) => update("city", event.target.value)}
            />
          </Field>
          <Field label="State" htmlFor="address-state">
            <Input
              id="address-state"
              value={form.state}
              onChange={(event) => update("state", event.target.value)}
            />
          </Field>
          <Field label="Country" htmlFor="address-country">
            <Input
              id="address-country"
              value={form.country}
              onChange={(event) => update("country", event.target.value)}
            />
          </Field>
          <Field label="Postal code (optional)" htmlFor="address-postal">
            <Input
              id="address-postal"
              value={form.postalCode ?? ""}
              onChange={(event) => update("postalCode", event.target.value)}
            />
          </Field>
        </div>
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
          <Checkbox
            label="Set as default address"
            checked={form.isDefault}
            onChange={(event) => update("isDefault", event.target.checked)}
          />
          <Button onClick={addAddress} loading={adding}>
            Add address
          </Button>
        </div>
      </div>
    </section>
  );
}
