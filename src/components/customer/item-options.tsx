"use client";

import Image from "next/image";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { QuantityStepper } from "@/components/ui/quantity-stepper";
import { lineKey, type CartLine } from "@/lib/cart";
import { formatMoney } from "@/lib/money";
import type { MenuItemView, OptionGroupView } from "@/lib/types";

const rule = ({ minChoices: min, maxChoices: max }: OptionGroupView) =>
  min === 0 ? `Optional, up to ${max}` : min === max ? `Choose ${min}` : `Choose ${min} to ${max}`;

export function ItemOptions({ item, onClose, onAdd }: { item: MenuItemView; onClose: () => void; onAdd: (line: CartLine) => void }) {
  const [chosen, setChosen] = useState<string[]>([]);
  const [quantity, setQuantity] = useState(1);
  const picked = item.optionGroups.flatMap((group) => group.options.filter((option) => chosen.includes(option.id)));
  const price = item.price + picked.reduce((sum, option) => sum + option.price, 0);
  const count = (group: OptionGroupView) => group.options.filter((option) => chosen.includes(option.id)).length;
  const missing = item.optionGroups.find((group) => count(group) < group.minChoices);

  function toggle(group: OptionGroupView, id: string, single: boolean) {
    const others = single ? chosen.filter((c) => !group.options.some((o) => o.id === c)) : chosen;
    setChosen(!single && chosen.includes(id) ? chosen.filter((c) => c !== id) : [...others, id]);
  }

  return (
    <Dialog open onClose={onClose} title={item.name}>
      <Image src={item.image} alt="" width={440} height={200} className="h-40 w-full rounded-2xl object-cover" />
      <p className="mt-3 text-ink-soft">{item.description}</p>
      {item.optionGroups.map((group) => {
        const single = group.minChoices === 1 && group.maxChoices === 1;
        return (
          <fieldset key={group.id} className="mt-5">
            <legend className="mb-2 flex w-full items-baseline justify-between font-bold">{group.name} <span className="text-xs font-normal text-ink-soft">{rule(group)}</span></legend>
            {group.options.map((option) => {
              const checked = chosen.includes(option.id);
              return (
                <label key={option.id} className="flex cursor-pointer items-center gap-3 border-b border-line py-3 has-disabled:opacity-50">
                  <input type={single ? "radio" : "checkbox"} name={group.id} checked={checked} disabled={!single && !checked && count(group) >= group.maxChoices} onChange={() => toggle(group, option.id, single)} className="size-5 accent-brand-600" />
                  <span className="flex-1">{option.name}</span>
                  <span className="text-sm text-ink-soft">{option.price ? `+ ${formatMoney(option.price)}` : "Included"}</span>
                </label>
              );
            })}
          </fieldset>
        );
      })}
      <div className="mt-6 flex items-center gap-3">
        <QuantityStepper name={item.name} quantity={quantity} onChange={(value) => setQuantity(Math.max(1, value))} />
        <Button
          size="lg"
          className="flex-1"
          disabled={missing !== undefined}
          onClick={() => onAdd({ key: lineKey(item.id, picked.map((o) => o.id)), itemId: item.id, name: item.name, image: item.image, price, options: picked.map(({ id, name }) => ({ id, name })), quantity })}
        >
          {missing ? `Choose ${missing.name.toLowerCase()}` : `Add for ${formatMoney(price * quantity)}`}
        </Button>
      </div>
    </Dialog>
  );
}
