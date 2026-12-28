"use client";

import { Field, Input } from "@/components/ui/field";
import { ServerForm } from "@/components/ui/server-form";
import { savePlatformSettings } from "@/server/actions";

export function PlatformSettingsForm({ value }: { value: { commissionPercent: number; deliveryFee: number; riderPayout: number; offerTimeoutSeconds: number } }) {
  return (
    <ServerForm action={savePlatformSettings} submit="Save settings" success="Settings saved" className="max-w-md space-y-5">
      <Field label="Commission on food (percent)"><Input name="commissionPercent" type="number" min={0} max={50} defaultValue={value.commissionPercent} required /></Field>
      <Field label="Delivery fee (rupees)" hint="Restaurants with free delivery charge customers nothing"><Input name="deliveryFee" type="number" min={0} max={2000} defaultValue={value.deliveryFee} required /></Field>
      <Field label="Rider payment for each delivery (rupees)"><Input name="riderPayout" type="number" min={0} max={2000} defaultValue={value.riderPayout} required /></Field>
      <Field label="Seconds a rider has to answer"><Input name="offerTimeoutSeconds" type="number" min={20} max={300} defaultValue={value.offerTimeoutSeconds} required /></Field>
    </ServerForm>
  );
}
