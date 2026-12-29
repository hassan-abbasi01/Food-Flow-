import "server-only";
import { randomInt } from "node:crypto";
import { hashPassword } from "better-auth/crypto";
import type { ApprovalStatus, Role } from "@/generated/prisma/enums";
import { orderCode } from "@/lib/format";
import { activeStatuses } from "@/lib/order-state";
import type { OrderStatus } from "@/lib/types";
import { newRestaurantSchema, settingsSchema } from "@/lib/validation";
import { db, isDuplicate, type Tx } from "../db";
import { AppError, notFoundError } from "../errors";
import { requireRole, type Actor } from "../session";
import { freeSlug } from "./account";
import { runDispatch } from "./dispatch";
import { notify } from "./notifications";
import { changeStatus, parseReason, staffIds } from "./orders";
import { restaurantActivity, salesByDay, type Period } from "./reports";

const record = (tx: Tx, actor: Actor, action: string, target: string) =>
  tx.auditLog.create({ data: { adminId: actor.id, action, target } });

/** An application can be approved or rejected. An approved account can be suspended and restored. */
function checkDecision(from: ApprovalStatus, to: ApprovalStatus) {
  const allowed: Record<ApprovalStatus, ApprovalStatus[]> = {
    PENDING: ["APPROVED", "REJECTED"], APPROVED: ["SUSPENDED"], SUSPENDED: ["APPROVED"], REJECTED: ["APPROVED"],
  };
  if (!allowed[from].includes(to)) throw new AppError("That change is not possible.");
}

export async function setRestaurantStatus(actor: Actor, id: string, status: ApprovalStatus) {
  requireRole(actor, "ADMIN");
  await db.$transaction(async (tx) => {
    const restaurant = await tx.restaurant.findUnique({ where: { id } });
    if (!restaurant) throw notFoundError("Restaurant");
    checkDecision(restaurant.status, status);
    await tx.restaurant.update({ where: { id }, data: { status } });
    const staff = await staffIds(tx, id);
    if (status === "APPROVED") await tx.user.updateMany({ where: { id: { in: staff }, role: "CUSTOMER" }, data: { role: "RESTAURANT_OWNER" } });
    await notify(tx, staff, { title: restaurant.name, body: `Your restaurant is now ${status.toLowerCase()}.`, href: status === "REJECTED" ? "/partner" : "/owner" });
    await record(tx, actor, `Restaurant ${status.toLowerCase()}`, restaurant.name);
  });
}

/** 14 random characters. Letters that look alike (l, I, O, 0, 1) are left out, as people type this by hand. */
function newPassword() {
  const letters = "abcdefghijkmnpqrstuvwxyzABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  return Array.from({ length: 14 }, () => letters[randomInt(letters.length)]).join("");
}

/** Makes the restaurant and the owner's account together. The password is returned once and stored only as a hash. */
export async function createRestaurant(actor: Actor, input: unknown) {
  requireRole(actor, "ADMIN");
  const { ownerName, ownerEmail: email, ...data } = newRestaurantSchema.parse(input);
  const password = newPassword();
  const hash = await hashPassword(password);
  const id = crypto.randomUUID();
  try {
    await db.$transaction(async (tx) => {
      if (await tx.user.count({ where: { email } })) throw new AppError("An account with this email already exists. Use another email.");
      await tx.user.create({ data: { id, email, name: ownerName, role: "RESTAURANT_OWNER", accounts: { create: { accountId: id, providerId: "credential", password: hash } } } });
      await tx.restaurant.create({ data: { ...data, slug: await freeSlug(tx, data.name), status: "APPROVED", staff: { create: { userId: id } } } });
      await notify(tx, [id], { title: `Welcome, ${data.name}`, body: "Change your password in Settings, then add your menu.", href: "/owner/settings" });
      await record(tx, actor, "Restaurant and owner added", `${data.name}, ${email}`);
    });
  } catch (error) {
    if (isDuplicate(error)) throw new AppError("This email or restaurant was just added. Please check the list.");
    throw error;
  }
  return { email, password };
}

/** For an owner who lost the password. The old one stops working, and every device is signed out. */
export async function resetOwnerPassword(actor: Actor, restaurantId: string) {
  requireRole(actor, "ADMIN");
  const password = newPassword();
  const hash = await hashPassword(password);
  return db.$transaction(async (tx) => {
    const staff = await tx.restaurantStaff.findFirst({ where: { restaurantId, user: { role: "RESTAURANT_OWNER" } }, include: { user: true, restaurant: true } });
    if (!staff) throw notFoundError("Restaurant owner");
    const { count } = await tx.account.updateMany({ where: { userId: staff.userId, providerId: "credential" }, data: { password: hash } });
    if (count === 0) throw new AppError("This owner does not sign in with a password.");
    await tx.session.deleteMany({ where: { userId: staff.userId } });
    await record(tx, actor, "Owner password replaced", `${staff.restaurant.name}, ${staff.user.email}`);
    return { email: staff.user.email, password };
  });
}

export async function setRiderStatus(actor: Actor, id: string, status: ApprovalStatus) {
  requireRole(actor, "ADMIN");
  await db.$transaction(async (tx) => {
    const rider = await tx.riderProfile.findUnique({ where: { id }, include: { user: true, assignments: { where: { status: "ACCEPTED" } } } });
    if (!rider) throw notFoundError("Rider");
    checkDecision(rider.status, status);
    if (status === "SUSPENDED" && rider.assignments.length) throw new AppError("This rider has an active delivery. Reassign or finish it first.");
    await tx.riderProfile.update({ where: { id }, data: { status, ...(status !== "APPROVED" && { online: false }) } });
    if (status === "SUSPENDED") {
      await tx.riderAssignment.updateMany({ where: { riderId: id, status: "OFFERED" }, data: { status: "CANCELLED" } });
      await tx.riderLocation.deleteMany({ where: { riderId: id } });
    }
    if (status === "APPROVED") await tx.user.updateMany({ where: { id: rider.userId, role: "CUSTOMER" }, data: { role: "RIDER" } });
    await notify(tx, [rider.userId], { title: "Rider account", body: `Your rider account is now ${status.toLowerCase()}.`, href: status === "REJECTED" ? "/partner" : "/rider" });
    await record(tx, actor, `Rider ${status.toLowerCase()}`, rider.user.name);
  });
}

export async function setUserSuspended(actor: Actor, id: string, suspended: boolean) {
  requireRole(actor, "ADMIN");
  await db.$transaction(async (tx) => {
    const user = await tx.user.findUnique({ where: { id } });
    if (!user) throw notFoundError("User");
    if (user.role === "ADMIN") throw new AppError("Admin accounts cannot be suspended here.");
    const delivering = await tx.riderAssignment.count({ where: { rider: { userId: id }, status: "ACCEPTED" } });
    if (suspended && delivering) throw new AppError("This rider has an active delivery. Reassign or finish it first.");
    await tx.user.update({ where: { id }, data: { suspended } });
    if (suspended) {
      await tx.session.deleteMany({ where: { userId: id } });
      await tx.riderProfile.updateMany({ where: { userId: id }, data: { online: false } });
    }
    await record(tx, actor, suspended ? "User suspended" : "User restored", user.email);
  });
}

export async function assignRider(actor: Actor, orderId: string, riderId: string) {
  requireRole(actor, "ADMIN");
  try {
    await db.$transaction(async (tx) => {
      const order = await tx.order.findUnique({ where: { id: orderId } });
      const rider = await tx.riderProfile.findFirst({ where: { id: riderId, status: "APPROVED", online: true, user: { suspended: false } }, include: { user: true } });
      if (!order) throw notFoundError("Order");
      if (order.status !== "READY_FOR_PICKUP") throw new AppError("A rider can only be assigned while the order waits for pickup.");
      if (!rider) throw new AppError("Choose a rider who is online.");
      const open = await tx.riderAssignment.findFirst({ where: { orderId, status: { in: ["OFFERED", "ACCEPTED"] } }, include: { rider: true } });
      if (open?.riderId === riderId && open.status === "ACCEPTED") throw new AppError("This rider already has the order.");
      if (open) {
        await tx.riderAssignment.update({ where: { id: open.id }, data: { status: "CANCELLED", finishedAt: new Date() } });
        if (open.riderId !== riderId) await notify(tx, [open.rider.userId], { title: `Order ${orderCode(order.number)} moved`, body: "An admin gave this order to another rider.", href: "/rider" });
      }
      const now = new Date();
      await tx.riderAssignment.create({ data: { orderId, riderId, status: "ACCEPTED", offeredAt: now, expiresAt: now, respondedAt: now } });
      await notify(tx, [rider.userId], { title: `Order ${orderCode(order.number)} assigned`, body: "An admin assigned you this delivery.", href: "/rider" });
      await record(tx, actor, `Rider ${rider.user.name} assigned`, orderCode(order.number));
    });
  } catch (error) {
    if (isDuplicate(error)) throw new AppError("This rider is busy with another order.");
    throw error;
  }
}

/** Cancels before pickup, or marks a picked-up delivery as failed. */
export async function stopOrder(actor: Actor, orderId: string, reason: unknown) {
  requireRole(actor, "ADMIN");
  const note = parseReason(reason);
  await db.$transaction(async (tx) => {
    const order = await tx.order.findUnique({ where: { id: orderId } });
    if (!order) throw notFoundError("Order");
    const to = order.status === "PICKED_UP" || order.status === "OUT_FOR_DELIVERY" ? "DELIVERY_FAILED" : "CANCELLED";
    await changeStatus(tx, { orderId, from: order.status, to, actor, note });
    const open = await tx.riderAssignment.findFirst({ where: { orderId, status: { in: ["OFFERED", "ACCEPTED"] } }, include: { rider: true } });
    if (open) await tx.riderAssignment.update({ where: { id: open.id }, data: { status: "CANCELLED", finishedAt: new Date() } });
    await notify(tx, [...(await staffIds(tx, order.restaurantId)), ...(open ? [open.rider.userId] : [])], { title: `Order ${orderCode(order.number)} stopped`, body: note, href: "/notifications" });
    await record(tx, actor, to === "CANCELLED" ? "Order cancelled" : "Delivery marked failed", orderCode(order.number));
  });
}

export async function saveSettings(actor: Actor, input: unknown) {
  requireRole(actor, "ADMIN");
  const data = settingsSchema.parse(input);
  await db.$transaction(async (tx) => {
    await tx.platformSettings.update({ where: { id: 1 }, data });
    await record(tx, actor, "Settings changed", `${data.commissionPercent}% commission, fee ${data.deliveryFee}, payout ${data.riderPayout}`);
  });
}

export async function getOverview(actor: Actor) {
  requireRole(actor, "ADMIN");
  await runDispatch();
  const [restaurants, users, ridersOnline, cash, days, pendingRestaurants, pendingRiders, waitingForRider, active] = await Promise.all([
    db.restaurant.count({ where: { status: "APPROVED" } }),
    db.user.count(),
    db.riderProfile.count({ where: { online: true } }),
    db.payment.aggregate({ where: { status: "COD_PENDING" }, _sum: { amount: true } }),
    salesByDay(),
    db.restaurant.findMany({ where: { status: "PENDING" }, orderBy: { createdAt: "asc" }, take: 5 }),
    db.riderProfile.findMany({ where: { status: "PENDING" }, include: { user: true }, orderBy: { createdAt: "asc" }, take: 5 }),
    db.order.count({ where: { status: "READY_FOR_PICKUP", assignments: { none: { status: { in: ["OFFERED", "ACCEPTED"] } } } } }),
    db.order.groupBy({ by: ["status"], where: { status: { in: activeStatuses } }, _count: true }),
  ]);
  const count = (...statuses: OrderStatus[]) => active.filter((row) => statuses.includes(row.status)).reduce((sum, row) => sum + row._count, 0);
  const live = { restaurant: count("PENDING"), kitchen: count("ACCEPTED", "PREPARING"), pickup: count("READY_FOR_PICKUP"), road: count("PICKED_UP", "OUT_FOR_DELIVERY") };
  return { live, restaurants, users, ridersOnline, cashToCollect: cash._sum.amount ?? 0, days, pendingRestaurants, pendingRiders, waitingForRider };
}

export async function getRestaurantActivity(actor: Actor, period: Period) {
  requireRole(actor, "ADMIN");
  return restaurantActivity(period);
}

/** The name is null when the id in the address is wrong. */
export async function getRestaurantName(actor: Actor, id: string) {
  requireRole(actor, "ADMIN");
  return (await db.restaurant.findUnique({ where: { id }, select: { name: true } }))?.name ?? null;
}

export async function listOrders(actor: Actor, view: "active" | "all", restaurantId?: string) {
  requireRole(actor, "ADMIN");
  await runDispatch();
  return db.order.findMany({
    where: { restaurantId, ...(view === "active" && { status: { in: activeStatuses } }) },
    include: {
      restaurant: { select: { name: true, city: true } },
      payment: true,
      assignments: { orderBy: { offeredAt: "asc" }, include: { rider: { select: { id: true, user: { select: { name: true } } } } } },
    },
    orderBy: { createdAt: "desc" },
    take: 100,
  });
}

export async function listFreeRiders(actor: Actor) {
  requireRole(actor, "ADMIN");
  return db.riderProfile.findMany({
    where: { status: "APPROVED", online: true, user: { suspended: false }, assignments: { none: { status: "ACCEPTED" } } },
    select: { id: true, city: true, user: { select: { name: true } } },
  });
}

export async function listRestaurantsForAdmin(actor: Actor) {
  requireRole(actor, "ADMIN");
  return db.restaurant.findMany({ include: { staff: { include: { user: { select: { name: true, email: true } } } }, _count: { select: { orders: true } } }, orderBy: [{ status: "asc" }, { name: "asc" }], take: 200 });
}

export async function listRiders(actor: Actor) {
  requireRole(actor, "ADMIN");
  return db.riderProfile.findMany({ include: { user: { select: { name: true, email: true } }, _count: { select: { assignments: { where: { status: "COMPLETED" } } } } }, orderBy: [{ status: "asc" }, { createdAt: "asc" }], take: 200 });
}

export async function listUsers(actor: Actor, query: string, role?: Role) {
  requireRole(actor, "ADMIN");
  return db.user.findMany({
    where: { role, ...(query && { OR: [{ name: { contains: query, mode: "insensitive" } }, { email: { contains: query, mode: "insensitive" } }] }) },
    select: { id: true, name: true, email: true, role: true, suspended: true, createdAt: true, _count: { select: { orders: true } } },
    orderBy: { createdAt: "desc" },
    take: 100,
  });
}

export async function getPayments(actor: Actor) {
  requireRole(actor, "ADMIN");
  const [totals, recent] = await Promise.all([
    db.payment.groupBy({ by: ["status"], _sum: { amount: true }, _count: true }),
    db.payment.findMany({ include: { order: { select: { number: true, restaurant: { select: { name: true } }, assignments: { where: { status: { in: ["ACCEPTED", "COMPLETED"] } }, select: { rider: { select: { user: { select: { name: true } } } } } } } } }, orderBy: { updatedAt: "desc" }, take: 100 }),
  ]);
  return { totals, recent };
}

export async function getReports(actor: Actor) {
  requireRole(actor, "ADMIN");
  const [days, totals, byRestaurant, names, byStatus, audit] = await Promise.all([
    salesByDay(),
    db.order.aggregate({ where: { status: "DELIVERED" }, _sum: { subtotal: true, commission: true, deliveryFee: true, riderPayout: true }, _count: true }),
    db.order.groupBy({ by: ["restaurantId"], where: { status: "DELIVERED" }, _sum: { subtotal: true, commission: true }, _count: true, orderBy: { _sum: { subtotal: "desc" } }, take: 20 }),
    db.restaurant.findMany({ select: { id: true, name: true } }),
    db.order.groupBy({ by: ["status"], _count: true }),
    db.auditLog.findMany({ include: { admin: { select: { name: true } } }, orderBy: { createdAt: "desc" }, take: 20 }),
  ]);
  return { days, totals, byStatus, audit, byRestaurant: byRestaurant.map((row) => ({ ...row, name: names.find((n) => n.id === row.restaurantId)?.name ?? "" })) };
}

export async function getSettings(actor: Actor) {
  requireRole(actor, "ADMIN");
  return db.platformSettings.findUniqueOrThrow({ where: { id: 1 } });
}
