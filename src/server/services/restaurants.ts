import "server-only";
import { menuItemSchema, restaurantSettingsSchema } from "@/lib/validation";
import type { OrderStatus } from "@/lib/types";
import { db } from "../db";
import { AppError, notFoundError } from "../errors";
import { requireRole, type Actor } from "../session";
import { runDispatch } from "./dispatch";
import { changeStatus, parseReason } from "./orders";
import { salesByDay } from "./reports";

/** The restaurant this owner works for. Every function below starts here. */
export async function getMyRestaurant(actor: Actor) {
  requireRole(actor, "RESTAURANT_OWNER");
  const staff = await db.restaurantStaff.findFirst({ where: { userId: actor.id }, include: { restaurant: true } });
  if (!staff) throw notFoundError("Restaurant");
  return staff.restaurant;
}

const next: Partial<Record<OrderStatus, OrderStatus>> = { PENDING: "ACCEPTED", ACCEPTED: "PREPARING", PREPARING: "READY_FOR_PICKUP" };

export async function advanceOrder(actor: Actor, orderId: string, from: OrderStatus) {
  const restaurant = await getMyRestaurant(actor);
  const to = next[from];
  if (!to) throw new AppError("This order cannot be changed that way.");
  await db.$transaction(async (tx) => {
    if (!(await tx.order.count({ where: { id: orderId, restaurantId: restaurant.id } }))) throw notFoundError("Order");
    await changeStatus(tx, { orderId, from, to, actor });
  });
  if (to === "READY_FOR_PICKUP") await runDispatch();
}

export async function rejectOrder(actor: Actor, orderId: string, reason: unknown) {
  const restaurant = await getMyRestaurant(actor);
  const note = parseReason(reason);
  await db.$transaction(async (tx) => {
    if (!(await tx.order.count({ where: { id: orderId, restaurantId: restaurant.id } }))) throw notFoundError("Order");
    await changeStatus(tx, { orderId, from: "PENDING", to: "REJECTED", actor, note });
  });
}

export async function getKitchen(actor: Actor) {
  const restaurant = await getMyRestaurant(actor);
  await runDispatch();
  const orders = await db.order.findMany({
    where: { restaurantId: restaurant.id, status: { in: ["PENDING", "ACCEPTED", "PREPARING", "READY_FOR_PICKUP"] } },
    // The restaurant does not need the customer's phone or address.
    select: {
      id: true, number: true, status: true, customerName: true, note: true, total: true, createdAt: true, items: true,
      assignments: { where: { status: { in: ["OFFERED", "ACCEPTED"] } }, select: { status: true, arrivedAt: true, rider: { select: { phone: true, plate: true, user: { select: { name: true } } } } } },
    },
    orderBy: { createdAt: "asc" },
  });
  return { restaurant, orders };
}

export async function getOwnerOrders(actor: Actor) {
  const { id } = await getMyRestaurant(actor);
  return db.order.findMany({
    where: { restaurantId: id },
    select: { id: true, number: true, status: true, customerName: true, subtotal: true, commission: true, createdAt: true, items: true, assignments: { where: { status: { in: ["ACCEPTED", "COMPLETED"] } }, select: { rider: { select: { user: { select: { name: true } } } } } } },
    orderBy: { createdAt: "desc" },
    take: 100,
  });
}

export async function getOwnerAnalytics(actor: Actor) {
  const restaurant = await getMyRestaurant(actor);
  const since = new Date(Date.now() - 7 * 86_400_000);
  const delivered = { restaurantId: restaurant.id, status: "DELIVERED" as const, createdAt: { gte: since } };
  const [sales, totals, topItems, reviews] = await Promise.all([
    salesByDay(restaurant.id),
    db.order.aggregate({ where: delivered, _sum: { subtotal: true, commission: true }, _count: true }),
    db.orderItem.groupBy({ by: ["name"], where: { order: delivered }, _sum: { quantity: true }, orderBy: { _sum: { quantity: "desc" } }, take: 5 }),
    db.review.findMany({ where: { restaurantId: restaurant.id }, include: { customer: { select: { name: true } } }, orderBy: { createdAt: "desc" }, take: 10 }),
  ]);
  return {
    restaurant, sales, reviews,
    orders: totals._count,
    revenue: totals._sum.subtotal ?? 0,
    commission: totals._sum.commission ?? 0,
    topItems: topItems.map((item) => ({ label: item.name, value: item._sum.quantity ?? 0 })),
  };
}

export async function getOwnerMenu(actor: Actor) {
  const { id } = await getMyRestaurant(actor);
  return db.menuCategory.findMany({
    where: { restaurantId: id },
    include: { items: { where: { archived: false }, orderBy: [{ sortOrder: "asc" }, { name: "asc" }], include: { optionGroups: { orderBy: { sortOrder: "asc" }, include: { options: { orderBy: { sortOrder: "asc" } } } } } } },
    orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
  });
}

export async function saveMenuItem(actor: Actor, input: unknown) {
  const { id: restaurantId } = await getMyRestaurant(actor);
  const { id, category, optionGroups, ...fields } = menuItemSchema.parse(input);
  await db.$transaction(async (tx) => {
    if (id && !(await tx.menuItem.count({ where: { id, archived: false, category: { restaurantId } } }))) throw notFoundError("Menu item");
    const { id: categoryId } = await tx.menuCategory.upsert({
      where: { restaurantId_name: { restaurantId, name: category } },
      create: { restaurantId, name: category, sortOrder: await tx.menuCategory.count({ where: { restaurantId } }) },
      update: {},
    });
    const groups = {
      create: optionGroups.map((group, i) => ({
        name: group.name, minChoices: group.minChoices, maxChoices: group.maxChoices, sortOrder: i,
        options: { create: group.options.map((option, j) => ({ ...option, sortOrder: j })) },
      })),
    };
    if (id) {
      await tx.optionGroup.deleteMany({ where: { menuItemId: id } });
      await tx.menuItem.update({ where: { id }, data: { ...fields, categoryId, optionGroups: groups } });
    } else {
      await tx.menuItem.create({ data: { ...fields, categoryId, optionGroups: groups } });
    }
    await tx.menuCategory.deleteMany({ where: { restaurantId, items: { none: {} } } });
  });
}

export async function updateMenuItem(actor: Actor, itemId: string, change: { available: boolean } | { archived: true }) {
  const { id: restaurantId } = await getMyRestaurant(actor);
  const data = "archived" in change ? { archived: true } : { available: Boolean(change.available) };
  const { count } = await db.menuItem.updateMany({ where: { id: itemId, category: { restaurantId } }, data });
  if (count === 0) throw notFoundError("Menu item");
}

export async function saveRestaurantSettings(actor: Actor, input: unknown) {
  const { id } = await getMyRestaurant(actor);
  const data = restaurantSettingsSchema.parse(input);
  await db.restaurant.update({ where: { id }, data });
}

