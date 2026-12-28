import "server-only";
import { restaurants } from "@/mocks/restaurants";
import type { Restaurant, RestaurantSummary } from "@/lib/types";

/*
 * Pages call these functions and never import mock data themselves.
 * In Module 4 only the inside of each function changes to a Prisma query.
 */

function toSummary(restaurant: Restaurant): RestaurantSummary {
  const { slug, name, tagline, cuisines, image, rating, reviewCount, etaMinutes, deliveryFee, area, isOpen } = restaurant;
  return { slug, name, tagline, cuisines, image, rating, reviewCount, etaMinutes, deliveryFee, area, isOpen };
}

export async function listRestaurants(): Promise<RestaurantSummary[]> {
  return restaurants.map(toSummary);
}

export async function getRestaurant(slug: string): Promise<Restaurant | null> {
  return restaurants.find((restaurant) => restaurant.slug === slug) ?? null;
}
