"use client";

import { LocationField } from "@/components/map/location-field";
import { Field, Input } from "@/components/ui/field";
import { ServerForm } from "@/components/ui/server-form";
import type { AddressInput } from "@/lib/validation";
import { saveAddress } from "@/server/actions";

export type SavedAddress = { id: string; label: string; line: string; area: string; city: string; phone: string; lat: number; lng: number };

export function AddressForm({ address, onDone }: { address?: SavedAddress; onDone: (id: string) => void }) {
  return (
    <ServerForm action={(values) => saveAddress(values as unknown as AddressInput, address?.id)} submit="Save address" success="Address saved" onDone={(id) => onDone(String(id))}>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Label"><Input name="label" defaultValue={address?.label ?? "Home"} required maxLength={30} /></Field>
        <Field label="Mobile number"><Input name="phone" type="tel" autoComplete="tel" placeholder="0300 1234567" defaultValue={address?.phone} required /></Field>
      </div>
      <Field label="House and street"><Input name="line" autoComplete="street-address" defaultValue={address?.line} required minLength={5} maxLength={160} /></Field>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Area"><Input name="area" placeholder="G-9" defaultValue={address?.area} required minLength={2} maxLength={60} /></Field>
        <Field label="City"><Input name="city" autoComplete="address-level2" defaultValue={address?.city ?? "Islamabad"} required maxLength={60} /></Field>
      </div>
      <LocationField initial={address ? [address.lat, address.lng] : null} />
    </ServerForm>
  );
}
