import type { Role } from "@/generated/prisma/enums";
import { db } from "@/server/db";
import { placeOrder } from "@/server/services/orders";
import { advanceOrder } from "@/server/services/restaurants";
import type { Actor } from "@/server/session";

/** Empties the test database. The config refuses to run against the real one. */
export async function reset() {
  await db.$executeRawUnsafe(`TRUNCATE "user", "Restaurant", "AuditLog", "rateLimit", "verification" CASCADE`);
  await db.platformSettings.update({ where: { id: 1 }, data: { commissionPercent: 15, deliveryFee: 80, riderPayout: 120, offerTimeoutSeconds: 45 } });
}

let n = 0;
export async function person(role: Role): Promise<Actor> {
  n++;
  return db.user.create({ data: { name: `${role} ${n}`, email: `u${n}-${Date.now()}@test.local`, role }, select: { id: true, role: true } });
}

export async function rider(position?: [number, number], data: { online?: boolean; city?: string } = {}) {
  const actor = await person("RIDER");
  const profile = await db.riderProfile.create({
    data: {
      userId: actor.id, phone: "+923001234567", city: "Islamabad", vehicle: "Bike", plate: "ABC", status: "APPROVED", online: true, lastSeenAt: new Date(), ...data,
      ...(position && { location: { create: { lat: position[0], lng: position[1], accuracy: 10, recordedAt: new Date() } } }),
    },
  });
  return { actor, profile };
}

export async function shop() {
  const owner = await person("RESTAURANT_OWNER");
  const restaurant = await db.restaurant.create({
    data: {
      slug: `shop-${++n}`, name: "Shop", tagline: "t", about: "a", cuisines: ["Test"], image: "/images/pizza.jpg", phone: "+923001234567", address: "x", area: "F-7", lat: 33.72, lng: 73.05, status: "APPROVED",
      staff: { create: { userId: owner.id } },
      categories: { create: { name: "Main", items: { create: { name: "Pizza", description: "d", price: 1000, image: "/images/pizza.jpg", optionGroups: { create: { name: "Size", minChoices: 1, maxChoices: 1, options: { create: [{ name: "Medium", price: 0, sortOrder: 0 }, { name: "Large", price: 400, sortOrder: 1 }] } } } } } } },
    },
    include: { categories: { include: { items: { include: { optionGroups: { include: { options: { orderBy: { sortOrder: "asc" } } } } } } } } },
  });
  const item = restaurant.categories[0].items[0];
  return { owner, restaurant, item, options: item.optionGroups[0].options };
}
export type Shop = Awaited<ReturnType<typeof shop>>;

export async function customer() {
  const actor = await person("CUSTOMER");
  const address = await db.address.create({ data: { userId: actor.id, label: "Home", line: "House 1", area: "G-9", city: "Islamabad", phone: "+923001234567", lat: 33.69, lng: 73.03 } });
  return { actor, address };
}
export type Customer = Awaited<ReturnType<typeof customer>>;

export const orderInput = (s: Shop, c: Customer) => ({
  restaurantId: s.restaurant.id, addressId: c.address.id, method: "COD" as const, idempotencyKey: crypto.randomUUID(),
  lines: [{ itemId: s.item.id, quantity: 2, optionIds: [s.options[1].id] }], expectedTotal: 2880,
});

/** Places an order and lets the kitchen finish it. */
export async function readyOrder(s: Shop, c: Customer) {
  const { id } = await placeOrder(c.actor, orderInput(s, c));
  for (const from of ["PENDING", "ACCEPTED", "PREPARING"] as const) await advanceOrder(s.owner, id, from);
  return id;
}
