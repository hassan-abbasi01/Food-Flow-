import "server-only";
import { Prisma } from "@/generated/prisma/client";
import { db } from "../db";

/** Delivered orders for each of the last 7 days, in Pakistan time. Quiet days show as zero. */
export async function salesByDay(restaurantId?: string) {
  const only = restaurantId ? Prisma.sql`AND o."restaurantId" = ${restaurantId}` : Prisma.empty;
  const rows = await db.$queryRaw<{ day: Date; orders: number; sales: number }[]>`
    SELECT d.day, COUNT(o.id)::int AS orders, COALESCE(SUM(o.subtotal), 0)::int AS sales
    FROM generate_series(
      date_trunc('day', now() AT TIME ZONE 'Asia/Karachi') - interval '6 days',
      date_trunc('day', now() AT TIME ZONE 'Asia/Karachi'),
      interval '1 day'
    ) AS d(day)
    LEFT JOIN "Order" o
      ON date_trunc('day', o."createdAt" AT TIME ZONE 'UTC' AT TIME ZONE 'Asia/Karachi') = d.day
      AND o.status = 'DELIVERED' ${only}
    GROUP BY d.day ORDER BY d.day`;
  const name = new Intl.DateTimeFormat("en-US", { weekday: "short", timeZone: "UTC" });
  return rows.map((row) => ({ label: name.format(row.day), orders: row.orders, sales: row.sales }));
}

export type Period = "today" | "week" | "all";

/**
 * What each restaurant did with the orders placed in a period, in Pakistan time.
 * received = waiting + accepted + rejected + cancelled (before the restaurant answered).
 */
export async function restaurantActivity(period: Period) {
  const days = { today: 0, week: 6, all: null }[period];
  const since = days === null ? Prisma.empty : Prisma.sql`
      AND o."createdAt" AT TIME ZONE 'UTC' AT TIME ZONE 'Asia/Karachi' >= date_trunc('day', now() AT TIME ZONE 'Asia/Karachi') - ${days}::int * interval '1 day'`;
  return db.$queryRaw<{ id: string; name: string; city: string; received: number; waiting: number; accepted: number; rejected: number; cancelled: number; kitchen: number; delivered: number; sales: number }[]>`
    SELECT r.id, r.name, r.city,
      COUNT(o.id)::int AS received,
      COUNT(o.id) FILTER (WHERE o.status = 'PENDING')::int AS waiting,
      COUNT(o.id) FILTER (WHERE o.accepted)::int AS accepted,
      COUNT(o.id) FILTER (WHERE o.status = 'REJECTED')::int AS rejected,
      COUNT(o.id) FILTER (WHERE o.status = 'CANCELLED' AND NOT o.accepted)::int AS cancelled,
      COUNT(o.id) FILTER (WHERE o.status IN ('ACCEPTED', 'PREPARING'))::int AS kitchen,
      COUNT(o.id) FILTER (WHERE o.status = 'DELIVERED')::int AS delivered,
      COALESCE(SUM(o.subtotal) FILTER (WHERE o.status = 'DELIVERED'), 0)::int AS sales
    FROM "Restaurant" r
    LEFT JOIN (
      SELECT o.*, EXISTS (SELECT 1 FROM "OrderStatusHistory" h WHERE h."orderId" = o.id AND h.status = 'ACCEPTED') AS accepted
      FROM "Order" o WHERE true ${since}
    ) o ON o."restaurantId" = r.id
    WHERE r.status IN ('APPROVED', 'SUSPENDED')
    GROUP BY r.id
    ORDER BY waiting DESC, received DESC, r.name
    LIMIT 200`;
}
