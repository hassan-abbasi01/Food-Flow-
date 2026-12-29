import "server-only";
import { orderCode } from "@/lib/format";
import { canChange, type OrderActor } from "@/lib/order-state";
import type { OrderStatus } from "@/lib/types";
import { placeOrderSchema, reasonSchema, reviewSchema, type PlaceOrderInput } from "@/lib/validation";
import { db, isDuplicate, type Tx } from "../db";
import { AppError, changedError, notFoundError } from "../errors";
import { requireRole, type Actor } from "../session";
import { queueAcceptedEmail } from "./emails";
import { notify } from "./notifications";
import { getPaymentProvider, syncPayment } from "./payments";
import { priceCart } from "./pricing";

const customerMessage: Partial<Record<OrderStatus, string>> = {
  ACCEPTED: "The restaurant accepted your order. It is being processed.",
  PREPARING: "Your food is being prepared.",
  READY_FOR_PICKUP: "Your food is ready and waiting for a rider.",
  PICKED_UP: "The rider has picked up your food.",
  OUT_FOR_DELIVERY: "Your rider is on the way.",
  DELIVERED: "Your order was delivered. Enjoy your meal!",
  REJECTED: "The restaurant could not take your order.",
  CANCELLED: "Your order was cancelled.",
  DELIVERY_FAILED: "The delivery could not be completed.",
};

/**
 * The single place where an order status changes. It checks the rule, updates the order,
 * writes the history, keeps the payment in step and tells the customer, all or nothing.
 */
export async function changeStatus(
  tx: Tx,
  { orderId, from, to, actor, note = "" }: { orderId: string; from: OrderStatus; to: OrderStatus; actor: Actor; note?: string },
) {
  if (!canChange(from, to, actor.role as OrderActor)) throw new AppError("This order cannot be changed that way.");
  // "status: from" means only one of two simultaneous requests can win.
  const { count } = await tx.order.updateMany({
    where: { id: orderId, status: from },
    data: { status: to, ...(to === "DELIVERED" && { deliveredAt: new Date() }) },
  });
  if (count === 0) throw changedError();
  await tx.orderStatusHistory.create({ data: { orderId, status: to, actorId: actor.id, note } });
  await syncPayment(tx, orderId, to);
  if (to === "ACCEPTED") await queueAcceptedEmail(tx, orderId);

  const order = await tx.order.findUniqueOrThrow({ where: { id: orderId } });
  await notify(tx, [order.customerId], {
    title: `Order ${orderCode(order.number)}`,
    body: `${customerMessage[to] ?? ""}${note ? ` ${note}` : ""}`,
    href: `/orders/${orderId}`,
  });
  return order;
}

export async function staffIds(tx: Tx, restaurantId: string) {
  return (await tx.restaurantStaff.findMany({ where: { restaurantId } })).map((s) => s.userId);
}

export async function placeOrder(actor: Actor, input: PlaceOrderInput): Promise<{ id: string }> {
  requireRole(actor, "CUSTOMER");
  const data = placeOrderSchema.parse(input);
  if (data.method === "ONLINE" && !getPaymentProvider()) {
    throw new AppError("Online payment is not available. Please choose cash on delivery.");
  }

  const key = { customerId_idempotencyKey: { customerId: actor.id, idempotencyKey: data.idempotencyKey } };
  const existing = await db.order.findUnique({ where: key, select: { id: true } });
  if (existing) return existing;

  try {
    return await db.$transaction(async (tx) => {
      const [address, customer, priced] = [
        await tx.address.findFirst({ where: { id: data.addressId, userId: actor.id } }),
        await tx.user.findUniqueOrThrow({ where: { id: actor.id } }),
        await priceCart(tx, data.restaurantId, data.lines),
      ];
      if (!address) throw new AppError("Choose a delivery address.");
      if (!priced.ok) throw new AppError(priced.problem);
      if (priced.restaurant.city !== address.city) throw new AppError(`${priced.restaurant.name} delivers only in ${priced.restaurant.city}.`);
      if (!priced.isOpen) throw new AppError(`${priced.restaurant.name} is not taking orders right now.`);
      if (priced.problems.length) throw new AppError(priced.problems[0]);
      if (priced.total !== data.expectedTotal) throw new AppError("A price has changed. Check the new total and try again.");

      const order = await tx.order.create({
        data: {
          customerId: actor.id,
          restaurantId: priced.restaurant.id,
          subtotal: priced.subtotal,
          deliveryFee: priced.deliveryFee,
          total: priced.total,
          commission: Math.round((priced.subtotal * priced.settings.commissionPercent) / 100),
          riderPayout: priced.settings.riderPayout,
          customerName: customer.name,
          phone: address.phone,
          addressLine: address.line,
          area: address.area,
          city: address.city,
          lat: address.lat,
          lng: address.lng,
          note: data.note,
          idempotencyKey: data.idempotencyKey,
          items: {
            create: priced.lines.map((line) => ({
              menuItemId: line.itemId,
              name: line.name,
              unitPrice: line.price,
              quantity: line.quantity,
              options: line.options.map((o) => o.name),
            })),
          },
          history: { create: { status: "PENDING", actorId: actor.id } },
          payment: { create: { method: "COD", status: "COD_PENDING", amount: priced.total } },
        },
      });
      await tx.cart.deleteMany({ where: { userId: actor.id } });
      await notify(tx, await staffIds(tx, priced.restaurant.id), {
        title: `New order ${orderCode(order.number)}`,
        body: `${priced.lines.reduce((n, l) => n + l.quantity, 0)} items from ${customer.name}.`,
        href: "/owner",
      });
      return { id: order.id };
    });
  } catch (error) {
    // A double click: the other request created the order first, so return that one.
    if (isDuplicate(error)) {
      const winner = await db.order.findUnique({ where: key, select: { id: true } });
      if (winner) return winner;
    }
    throw error;
  }
}

export async function cancelMyOrder(actor: Actor, orderId: string) {
  requireRole(actor, "CUSTOMER");
  await db.$transaction(async (tx) => {
    const order = await tx.order.findFirst({ where: { id: orderId, customerId: actor.id } });
    if (!order) throw notFoundError("Order");
    if (order.status !== "PENDING") throw new AppError("The restaurant has already accepted this order, so it cannot be cancelled here.");
    await changeStatus(tx, { orderId, from: order.status, to: "CANCELLED", actor });
    await notify(tx, await staffIds(tx, order.restaurantId), {
      title: `Order ${orderCode(order.number)} cancelled`,
      body: "The customer cancelled before it was accepted.",
      href: "/owner/orders",
    });
  });
}

export const listMyOrders = (actor: Actor) =>
  db.order.findMany({
    where: { customerId: actor.id },
    include: { restaurant: { select: { name: true, image: true, slug: true } }, items: true, review: { select: { id: true } } },
    orderBy: { createdAt: "desc" },
    take: 50,
  });

export async function reviewOrder(actor: Actor, input: unknown) {
  requireRole(actor, "CUSTOMER");
  const { orderId, foodRating, riderRating, comment } = reviewSchema.parse(input);
  try {
    await db.$transaction(async (tx) => {
      const order = await tx.order.findFirst({
        where: { id: orderId, customerId: actor.id },
        include: { assignments: { where: { status: "COMPLETED" } } },
      });
      if (!order) throw notFoundError("Order");
      if (order.status !== "DELIVERED") throw new AppError("You can review an order after it is delivered.");
      const riderId = order.assignments[0]?.riderId ?? null;
      await tx.review.create({ data: { orderId, customerId: actor.id, restaurantId: order.restaurantId, riderId, foodRating, riderRating, comment } });
      await tx.restaurant.update({
        where: { id: order.restaurantId },
        data: { ratingSum: { increment: foodRating }, ratingCount: { increment: 1 } },
      });
      if (riderId) {
        await tx.riderProfile.update({ where: { id: riderId }, data: { ratingSum: { increment: riderRating }, ratingCount: { increment: 1 } } });
      }
      await notify(tx, await staffIds(tx, order.restaurantId), {
        title: "New review",
        body: `${foodRating} of 5 for order ${orderCode(order.number)}.`,
        href: "/owner/analytics",
      });
    });
  } catch (error) {
    if (isDuplicate(error)) throw new AppError("You have already reviewed this order.");
    throw error;
  }
}

/** Shared by the restaurant and the admin: every rejection needs a reason. */
export const parseReason = (reason: unknown) => reasonSchema.parse(reason);
