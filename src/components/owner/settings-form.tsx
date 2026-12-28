"use client";

import { Field, Input } from "@/components/ui/field";
import { ServerForm } from "@/components/ui/server-form";
import { parseClock, toClock } from "@/lib/hours";
import type { RestaurantSettingsInput } from "@/lib/validation";
import { saveRestaurantSettings } from "@/server/actions";
import type { getMyRestaurant } from "@/server/services/restaurants";
import { RestaurantFields } from "./restaurant-fields";

const check = "flex items-center gap-3 font-semibold";

export function RestaurantSettingsForm({ restaurant: r }: { restaurant: Awaited<ReturnType<typeof getMyRestaurant>> }) {
  return (
    <ServerForm
      submit="Save settings"
      success="Settings saved"
      className="max-w-2xl space-y-5"
      action={({ opens, closes, ...values }) => {
        const opensAt = parseClock(String(opens));
        const close = parseClock(String(closes));
        return saveRestaurantSettings({
          ...(values as unknown as RestaurantSettingsInput),
          opensAt,
          // Closing at or before opening means the next day. The same time means open 24 hours.
          closesAt: close <= opensAt ? close + 1440 : close,
          acceptingOrders: values.acceptingOrders === "on",
          freeDelivery: values.freeDelivery === "on",
        });
      }}
    >
      <label className={check}><input type="checkbox" name="acceptingOrders" defaultChecked={r.acceptingOrders} className="size-5 accent-brand-600" /> Take orders during opening hours</label>
      <label className={check}><input type="checkbox" name="freeDelivery" defaultChecked={r.freeDelivery} className="size-5 accent-brand-600" /> Offer free delivery</label>
      <div className="grid gap-4 sm:grid-cols-3">
        <Field label="Opens"><Input type="time" name="opens" defaultValue={toClock(r.opensAt)} required /></Field>
        <Field label="Closes" hint="Same as opening means 24 hours"><Input type="time" name="closes" defaultValue={toClock(r.closesAt)} required /></Field>
        <Field label="Cooking time in minutes"><Input type="number" name="prepMinutes" min={5} max={120} defaultValue={r.prepMinutes} required /></Field>
      </div>
      <RestaurantFields value={r} />
    </ServerForm>
  );
}
