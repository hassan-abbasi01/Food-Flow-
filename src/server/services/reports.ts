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
