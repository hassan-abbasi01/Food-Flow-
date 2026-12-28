import "server-only";
import type { z } from "zod";
import type { CartLine } from "@/lib/cart";
import { lineKey } from "@/lib/cart";
import { isWithinHours } from "@/lib/hours";
import type { cartLinesSchema } from "@/lib/validation";
import type { Tx } from "../db";

export type RequestedLine = z.output<typeof cartLinesSchema>[number];

/**
 * Calculates the real price from the database. Prices sent by a browser are never used.
 * Both the checkout page and order creation call this, so they always agree.
 */
export async function priceCart(tx: Tx, restaurantId: string, requested: RequestedLine[]) {
  const restaurant = await tx.restaurant.findFirst({ where: { id: restaurantId, status: "APPROVED" } });
  if (!restaurant) return { ok: false as const, problem: "This restaurant is not available any more." };
  const settings = await tx.platformSettings.findUniqueOrThrow({ where: { id: 1 } });
  const items = await tx.menuItem.findMany({
    where: { id: { in: requested.map((line) => line.itemId) }, archived: false, category: { restaurantId } },
    include: { optionGroups: { include: { options: true } } },
  });

  const lines: CartLine[] = [];
  const problems: string[] = [];
  for (const { itemId, quantity, optionIds } of requested) {
    const item = items.find((i) => i.id === itemId);
    if (!item) {
      problems.push("One item is no longer on the menu, so it was removed.");
      continue;
    }
    if (!item.available) {
      problems.push(`${item.name} is sold out, so it was removed.`);
      continue;
    }
    const chosen = item.optionGroups.flatMap((group) => group.options.filter((o) => optionIds.includes(o.id)));
    const valid =
      chosen.length === new Set(optionIds).size &&
      optionIds.length === new Set(optionIds).size &&
      item.optionGroups.every((group) => {
        const count = group.options.filter((o) => optionIds.includes(o.id)).length;
        return count >= group.minChoices && count <= group.maxChoices;
      });
    if (!valid) {
      problems.push(`The choices for ${item.name} have changed. Please add it again.`);
      continue;
    }
    lines.push({
      key: lineKey(item.id, optionIds),
      itemId: item.id,
      name: item.name,
      image: item.image,
      price: item.price + chosen.reduce((sum, o) => sum + o.price, 0),
      options: chosen.map((o) => ({ id: o.id, name: o.name })),
      quantity,
    });
  }

  const subtotal = lines.reduce((sum, line) => sum + line.price * line.quantity, 0);
  const deliveryFee = restaurant.freeDelivery ? 0 : settings.deliveryFee;
  return {
    ok: true as const,
    restaurant,
    settings,
    lines,
    problems,
    isOpen: restaurant.acceptingOrders && isWithinHours(restaurant.opensAt, restaurant.closesAt),
    subtotal,
    deliveryFee,
    total: subtotal + deliveryFee,
  };
}
