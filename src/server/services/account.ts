import "server-only";
import { addressSchema, cartLinesSchema, restaurantApplicationSchema, riderSchema } from "@/lib/validation";
import type { Cart } from "@/lib/cart";
import { db, type Tx } from "../db";
import { AppError, notFoundError } from "../errors";
import { requireRole, type Actor } from "../session";
import { notify } from "./notifications";
import { priceCart } from "./pricing";

export const listAddresses = (actor: Actor) => db.address.findMany({ where: { userId: actor.id }, orderBy: { createdAt: "desc" } });

export async function saveAddress(actor: Actor, input: unknown, id?: string) {
  const data = addressSchema.parse(input);
  if (!id) {
    if ((await db.address.count({ where: { userId: actor.id } })) >= 10) throw new AppError("You can save up to 10 addresses.");
    return db.address.create({ data: { ...data, userId: actor.id } });
  }
  const { count } = await db.address.updateMany({ where: { id, userId: actor.id }, data });
  if (count === 0) throw notFoundError("Address");
  return db.address.findUniqueOrThrow({ where: { id } });
}

export async function deleteAddress(actor: Actor, id: string) {
  await db.address.deleteMany({ where: { id, userId: actor.id } });
}

/** Current prices for a cart, straight from the database. */
export async function quoteCart(restaurantId: string, lines: unknown) {
  const quote = await priceCart(db, restaurantId, cartLinesSchema.parse(lines));
  if (!quote.ok) throw new AppError(quote.problem);
  const { restaurant, subtotal, deliveryFee, total, problems, isOpen } = quote;
  const cart: Cart = {
    restaurant: quote.lines.length ? { id: restaurant.id, slug: restaurant.slug, name: restaurant.name, deliveryFee } : null,
    lines: quote.lines,
  };
  return { city: restaurant.city, cart, subtotal, deliveryFee, total, problems, isOpen };
}

export async function saveCart(actor: Actor, restaurantId: string | null, input: unknown) {
  requireRole(actor, "CUSTOMER");
  const lines = cartLinesSchema.parse(input);
  await db.$transaction(async (tx) => {
    const known = restaurantId
      ? await tx.menuItem.findMany({ where: { id: { in: lines.map((l) => l.itemId) }, category: { restaurantId } }, select: { id: true } })
      : [];
    const items = lines.filter((l) => known.some((k) => k.id === l.itemId)).map((l) => ({ menuItemId: l.itemId, quantity: l.quantity, optionIds: l.optionIds }));
    if (!restaurantId || items.length === 0) {
      await tx.cart.deleteMany({ where: { userId: actor.id } });
      return;
    }
    const cart = await tx.cart.upsert({ where: { userId: actor.id }, create: { userId: actor.id, restaurantId }, update: { restaurantId } });
    await tx.cartItem.deleteMany({ where: { cartId: cart.id } });
    await tx.cartItem.createMany({ data: items.map((item) => ({ cartId: cart.id, ...item })) });
  });
}

export async function loadCart(actor: Actor): Promise<Cart | null> {
  const saved = await db.cart.findUnique({ where: { userId: actor.id }, include: { items: true } });
  if (!saved) return null;
  const quote = await priceCart(db, saved.restaurantId, saved.items.map((i) => ({ itemId: i.menuItemId, quantity: i.quantity, optionIds: i.optionIds })));
  if (!quote.ok || quote.lines.length === 0) return null;
  const { id, slug, name } = quote.restaurant;
  return { restaurant: { id, slug, name, deliveryFee: quote.deliveryFee }, lines: quote.lines };
}

export async function getApplications(actor: Actor) {
  const [rider, staff] = await Promise.all([
    db.riderProfile.findUnique({ where: { userId: actor.id } }),
    db.restaurantStaff.findFirst({ where: { userId: actor.id }, include: { restaurant: true } }),
  ]);
  return { rider, restaurant: staff?.restaurant ?? null };
}

async function checkCanApply(tx: Tx, actor: Actor) {
  requireRole(actor, "CUSTOMER");
  const open = (await tx.riderProfile.count({ where: { userId: actor.id } })) + (await tx.restaurantStaff.count({ where: { userId: actor.id } }));
  if (open) throw new AppError("You have already sent an application.");
}

async function tellAdmins(tx: Tx, body: string, href: string) {
  const admins = await tx.user.findMany({ where: { role: "ADMIN" }, select: { id: true } });
  await notify(tx, admins.map((a) => a.id), { title: "New application", body, href });
}

export async function applyAsRider(actor: Actor, input: unknown) {
  const data = riderSchema.parse(input);
  await db.$transaction(async (tx) => {
    await checkCanApply(tx, actor);
    await tx.riderProfile.create({ data: { ...data, userId: actor.id } });
    await tellAdmins(tx, "Someone wants to become a rider.", "/admin/riders");
  });
}

/** The restaurant's web address, made from its name. */
export async function freeSlug(tx: Tx, name: string) {
  const base = name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "restaurant";
  return (await tx.restaurant.count({ where: { slug: base } })) ? `${base}-${crypto.randomUUID().slice(0, 6)}` : base;
}

export async function applyAsRestaurant(actor: Actor, input: unknown) {
  const data = restaurantApplicationSchema.parse(input);
  await db.$transaction(async (tx) => {
    await checkCanApply(tx, actor);
    await tx.restaurant.create({ data: { ...data, slug: await freeSlug(tx, data.name), staff: { create: { userId: actor.id } } } });
    await tellAdmins(tx, `${data.name} wants to join.`, "/admin/restaurants");
  });
}

export async function updateRiderProfile(actor: Actor, input: unknown) {
  requireRole(actor, "RIDER");
  await db.riderProfile.update({ where: { userId: actor.id }, data: riderSchema.parse(input) });
}
