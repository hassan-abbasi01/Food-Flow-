import "server-only";
import type { Prisma } from "@/generated/prisma/client";
import { formatDateTime } from "@/lib/format";
import { formatHours, isWithinHours } from "@/lib/hours";
import type { RestaurantDetails, RestaurantSummary } from "@/lib/types";
import { db } from "../db";

/** Added to the kitchen time for the ride. A rough range, shown before a real route is known. */
const RIDE_MINUTES = [10, 20] as const;

function toSummary(r: Prisma.RestaurantGetPayload<object>, platformFee: number): RestaurantSummary {
  return {
    id: r.id, slug: r.slug, name: r.name, tagline: r.tagline, cuisines: r.cuisines, image: r.image, area: r.area, city: r.city,
    rating: r.ratingCount ? Math.round((r.ratingSum / r.ratingCount) * 10) / 10 : null,
    reviewCount: r.ratingCount,
    etaMinutes: [r.prepMinutes + RIDE_MINUTES[0], r.prepMinutes + RIDE_MINUTES[1]],
    deliveryFee: r.freeDelivery ? 0 : platformFee,
    hours: formatHours(r.opensAt, r.closesAt),
    isOpen: r.acceptingOrders && isWithinHours(r.opensAt, r.closesAt),
  };
}

const platformFee = async () => (await db.platformSettings.findUniqueOrThrow({ where: { id: 1 } })).deliveryFee;

export async function listRestaurants(): Promise<RestaurantSummary[]> {
  const [rows, fee] = await Promise.all([db.restaurant.findMany({ where: { status: "APPROVED" }, orderBy: { createdAt: "asc" }, take: 200 }), platformFee()]);
  return rows.map((row) => toSummary(row, fee));
}

export async function getRestaurant(slug: string): Promise<RestaurantDetails | null> {
  const [row, fee] = await Promise.all([
    db.restaurant.findFirst({
      where: { slug, status: "APPROVED" },
      include: {
        categories: {
          orderBy: { sortOrder: "asc" },
          include: { items: { where: { archived: false }, orderBy: { sortOrder: "asc" }, include: { optionGroups: { orderBy: { sortOrder: "asc" }, include: { options: { orderBy: { sortOrder: "asc" } } } } } } },
        },
        reviews: { orderBy: { createdAt: "desc" }, take: 20, include: { customer: { select: { name: true } } } },
      },
    }),
    platformFee(),
  ]);
  if (!row) return null;
  return {
    ...toSummary(row, fee),
    about: row.about, address: row.address, phone: row.phone,
    menu: row.categories.flatMap((category) =>
      category.items.map((item) => ({
        id: item.id, name: item.name, description: item.description, price: item.price, image: item.image, category: category.name, available: item.available,
        optionGroups: item.optionGroups.map((g) => ({ id: g.id, name: g.name, minChoices: g.minChoices, maxChoices: g.maxChoices, options: g.options.map((o) => ({ id: o.id, name: o.name, price: o.price })) })),
      })),
    ),
    // Only the first name is public.
    reviews: row.reviews.map((r) => ({ id: r.id, author: r.customer.name.split(" ")[0], rating: r.foodRating, text: r.comment, when: formatDateTime(r.createdAt) })),
  };
}
