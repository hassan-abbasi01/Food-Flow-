import "server-only";
import { orderCode } from "@/lib/format";
import { distanceMetres } from "@/lib/geo";
import type { LatLng } from "@/lib/types";
import { db, isDuplicate } from "../db";
import { notify } from "./notifications";

const OPEN = ["OFFERED", "ACCEPTED"] as const;
/** A rider whose page has been silent this long is treated as gone. */
const SEEN_WITHIN_MS = 2 * 60_000;
/** After missing an offer, a rider can get the same order again after this time. */
const RETRY_AFTER_MS = 2 * 60_000;

/**
 * Closes expired offers and offers waiting orders to the nearest free rider in the restaurant's city.
 * Vercel has no program that runs all the time, so open panels call this when they refresh.
 * Running it twice together is safe: the database allows one open assignment per order and rider.
 */
export async function runDispatch(now = new Date()) {
  await db.riderAssignment.updateMany({
    where: { status: "OFFERED", expiresAt: { lte: now } },
    data: { status: "EXPIRED", respondedAt: now },
  });

  const waiting = await db.order.findMany({
    where: { status: "READY_FOR_PICKUP", assignments: { none: { status: { in: [...OPEN] } } } },
    include: { restaurant: true, assignments: true },
    orderBy: { createdAt: "asc" },
    take: 20,
  });
  if (waiting.length === 0) return;

  const riders = await db.riderProfile.findMany({
    where: {
      status: "APPROVED",
      online: true,
      lastSeenAt: { gte: new Date(now.getTime() - SEEN_WITHIN_MS) },
      user: { suspended: false },
      assignments: { none: { status: { in: [...OPEN] } } },
    },
    include: { location: true },
  });
  const { offerTimeoutSeconds } = await db.platformSettings.findUniqueOrThrow({ where: { id: 1 } });

  for (const order of waiting) {
    const pickup: LatLng = [order.restaurant.lat, order.restaurant.lng];
    // Riders without a known position are asked last.
    const distance = (rider: (typeof riders)[number]) =>
      rider.location ? distanceMetres([rider.location.lat, rider.location.lng], pickup) : Infinity;
    const candidates = riders
      .filter((rider) =>
        rider.city === order.restaurant.city &&
        order.assignments.every(
          (a) =>
            a.riderId !== rider.id ||
            (a.status === "EXPIRED" && now.getTime() - a.expiresAt.getTime() > RETRY_AFTER_MS),
        ),
      )
      .sort((a, b) => distance(a) - distance(b) || a.createdAt.getTime() - b.createdAt.getTime());

    for (const rider of candidates) {
      try {
        await db.$transaction(async (tx) => {
          await tx.riderAssignment.create({
            data: { orderId: order.id, riderId: rider.id, offeredAt: now, expiresAt: new Date(now.getTime() + offerTimeoutSeconds * 1000) },
          });
          await notify(tx, [rider.userId], {
            title: "New delivery request",
            body: `${orderCode(order.number)} from ${order.restaurant.name}.`,
            href: "/rider",
          });
        });
        riders.splice(riders.indexOf(rider), 1);
        break;
      } catch (error) {
        // Another request offered this order or this rider a moment ago. Try the next rider.
        if (!isDuplicate(error)) throw error;
      }
    }
  }
}
