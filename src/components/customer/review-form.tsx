"use client";

import { Field, Textarea } from "@/components/ui/field";
import { ServerForm } from "@/components/ui/server-form";
import { reviewOrder } from "@/server/actions";

function Rating({ name, label }: { name: string; label: string }) {
  return (
    <fieldset>
      <legend className="mb-1.5 text-sm font-semibold">{label}</legend>
      <div className="flex gap-2">
        {[1, 2, 3, 4, 5].map((value) => (
          <label key={value} className="grid size-11 cursor-pointer place-items-center rounded-xl border-2 border-line font-bold transition has-checked:border-amber-400 has-checked:bg-amber-100 has-focus-visible:outline-2">
            <input type="radio" name={name} value={value} required className="sr-only" aria-label={`${value} of 5`} />{value}
          </label>
        ))}
      </div>
    </fieldset>
  );
}

export function ReviewForm({ orderId }: { orderId: string }) {
  return (
    <ServerForm action={(values) => reviewOrder({ ...values, orderId })} submit="Send review" success="Thank you for your review">
      <Rating name="foodRating" label="How was the food?" />
      <Rating name="riderRating" label="How was the rider?" />
      <Field label="Comment (optional)"><Textarea name="comment" maxLength={500} /></Field>
    </ServerForm>
  );
}
