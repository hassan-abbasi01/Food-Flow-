import "server-only";
import { orderCode } from "@/lib/format";
import { locationSchema } from "@/lib/validation";
import type { OrderStatus } from "@/lib/types";
import { db, type Tx } from "../db";
import { AppError, changedError, notFoundError } from "../errors";
import { requireRole, type Actor } from "../session";
import { runDispatch } from "./dispatch";
import { notify } from "./notifications";
import { changeStatus, parseReason, staffIds } from "./orders";

export async function getRider(actor: Actor) {
  requireRole(actor, "RIDER");
  const rider = await db.riderProfile.findUnique({ where: { userId: actor.id } });
  if (!rider) throw notFoundError("Rider profile");
  return rider;
}

export async function setOnline(actor: Actor, online: boolean) {
  const rider = await getRider(actor);
  if (rider.status !== "APPROVED") throw new AppError("Your rider account is not active.");
  if (!online) {
    const busy = await db.riderAssignment.count({ where: { riderId: rider.id, status: "ACCEPTED" } });
    if (busy) throw new AppError("Finish your current delivery before you go offline.");
    await db.$transaction([
      db.riderAssignment.updateMany({ where: { riderId: rider.id, status: "OFFERED" }, data: { status: "REJECTED", respondedAt: new Date() } }),
      // Offline means we no longer keep the rider's position.
      db.riderLocation.deleteMany({ where: { riderId: rider.id } }),
      db.riderProfile.update({ where: { id: rider.id }, data: { online: false } }),
    ]);
  } else {
    await db.riderProfile.update({ where: { id: rider.id }, data: { online: true, lastSeenAt: new Date() } });
  }
  await runDispatch();
}

/** The rider screen: open offer or active delivery. Loading it also shows the rider is present. */
export async function getRiderHome(actor: Actor) {
  const rider = await getRider(actor);
  if (rider.online) await db.riderProfile.update({ where: { id: rider.id }, data: { lastSeenAt: new Date() } });
  await runDispatch();
  const assignment = await db.riderAssignment.findFirst({
    where: { riderId: rider.id, status: { in: ["OFFERED", "ACCEPTED"] } },
    include: { order: { include: { restaurant: true, items: true, payment: true } } },
  });
  return { rider, assignment };
}

export async function acceptOffer(actor: Actor, assignmentId: string) {
  const rider = await getRider(actor);
  await db.$transaction(async (tx) => {
    const { count } = await tx.riderAssignment.updateMany({
      where: { id: assignmentId, riderId: rider.id, status: "OFFERED", expiresAt: { gt: new Date() }, order: { status: "READY_FOR_PICKUP" } },
      data: { status: "ACCEPTED", respondedAt: new Date() },
    });
    if (count === 0) throw new AppError("This request has expired or was given to another rider.");
    const { order } = await tx.riderAssignment.findUniqueOrThrow({ where: { id: assignmentId }, include: { order: true } });
    await notify(tx, [order.customerId], { title: `Order ${orderCode(order.number)}`, body: "A rider is going to the restaurant.", href: `/orders/${order.id}` });
    await notify(tx, await staffIds(tx, order.restaurantId), { title: `Rider found for ${orderCode(order.number)}`, body: "The rider is on the way to you.", href: "/owner" });
  });
}

export async function rejectOffer(actor: Actor, assignmentId: string) {
  const rider = await getRider(actor);
  const { count } = await db.riderAssignment.updateMany({
    where: { id: assignmentId, riderId: rider.id, status: "OFFERED" },
    data: { status: "REJECTED", respondedAt: new Date() },
  });
  if (count === 0) throw changedError();
  await runDispatch();
}

/** Finds the assignment only if it belongs to this rider and is still active. */
async function myDelivery(tx: Tx, actor: Actor, assignmentId: string) {
  requireRole(actor, "RIDER");
  const assignment = await tx.riderAssignment.findFirst({
    where: { id: assignmentId, status: "ACCEPTED", rider: { userId: actor.id } },
    include: { order: true },
  });
  if (!assignment) throw notFoundError("Delivery");
  return assignment;
}

export async function arriveAtRestaurant(actor: Actor, assignmentId: string) {
  await db.$transaction(async (tx) => {
    const { order } = await myDelivery(tx, actor, assignmentId);
    const { count } = await tx.riderAssignment.updateMany({ where: { id: assignmentId, arrivedAt: null }, data: { arrivedAt: new Date() } });
    if (count) await notify(tx, await staffIds(tx, order.restaurantId), { title: `Rider arrived for ${orderCode(order.number)}`, body: "Please hand over the order.", href: "/owner" });
  });
}

async function moveOrder(actor: Actor, assignmentId: string, from: OrderStatus, to: OrderStatus) {
  await db.$transaction(async (tx) => {
    const assignment = await myDelivery(tx, actor, assignmentId);
    if (to === "PICKED_UP" && !assignment.arrivedAt) throw new AppError("Confirm that you are at the restaurant first.");
    await changeStatus(tx, { orderId: assignment.orderId, from, to, actor });
    if (to === "DELIVERED") {
      await tx.riderAssignment.update({ where: { id: assignmentId }, data: { status: "COMPLETED", finishedAt: new Date(), earnings: assignment.order.riderPayout } });
      await tx.riderLocation.updateMany({ where: { riderId: assignment.riderId }, data: { assignmentId: null } });
    }
  });
}
export const confirmPickup = (actor: Actor, id: string) => moveOrder(actor, id, "READY_FOR_PICKUP", "PICKED_UP");
export const startDelivery = (actor: Actor, id: string) => moveOrder(actor, id, "PICKED_UP", "OUT_FOR_DELIVERY");
export const confirmDelivery = (actor: Actor, id: string) => moveOrder(actor, id, "OUT_FOR_DELIVERY", "DELIVERED");

export async function reportFailure(actor: Actor, assignmentId: string, reason: unknown) {
  const note = parseReason(reason);
  await db.$transaction(async (tx) => {
    const { order, riderId } = await myDelivery(tx, actor, assignmentId);
    await changeStatus(tx, { orderId: order.id, from: order.status, to: "DELIVERY_FAILED", actor, note });
    await tx.riderAssignment.update({ where: { id: assignmentId }, data: { status: "CANCELLED", finishedAt: new Date() } });
    await tx.riderLocation.updateMany({ where: { riderId }, data: { assignmentId: null } });
    const admins = await tx.user.findMany({ where: { role: "ADMIN" }, select: { id: true } });
    await notify(tx, admins.map((a) => a.id), { title: `Delivery failed: ${orderCode(order.number)}`, body: note, href: "/admin/orders" });
  });
}

/** Saves the latest GPS position. Refused unless the rider is approved and online. */
export async function saveLocation(actor: Actor, input: unknown) {
  const { lat, lng, accuracy } = locationSchema.parse(input);
  const rider = await getRider(actor);
  if (rider.status !== "APPROVED" || !rider.online) throw new AppError("Go online to share your location.");
  const active = await db.riderAssignment.findFirst({ where: { riderId: rider.id, status: "ACCEPTED" }, select: { id: true } });
  const data = { lat, lng, accuracy, recordedAt: new Date(), assignmentId: active?.id ?? null };
  await db.$transaction([
    db.riderLocation.upsert({ where: { riderId: rider.id }, create: { riderId: rider.id, ...data }, update: data }),
    db.riderProfile.update({ where: { id: rider.id }, data: { lastSeenAt: new Date() } }),
  ]);
  return { delivering: active !== null };
}

export async function getRiderHistory(actor: Actor) {
  const rider = await getRider(actor);
  return db.riderAssignment.findMany({
    where: { riderId: rider.id, OR: [{ status: "COMPLETED" }, { status: "CANCELLED", respondedAt: { not: null } }] },
    // Only the area is returned. The full address and phone are hidden once a job ends.
    select: { id: true, status: true, earnings: true, finishedAt: true, respondedAt: true, order: { select: { number: true, area: true, status: true, restaurant: { select: { name: true } } } } },
    orderBy: { respondedAt: "desc" },
    take: 100,
  });
}
