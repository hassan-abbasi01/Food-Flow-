import type { RestaurantSummary } from "./types";

export type SortKey = "recommended" | "rating" | "fastest" | "fee";
export type RestaurantFilter = {
  query: string;
  cuisine: string | null;
  freeDelivery: boolean;
  openNow: boolean;
  sort: SortKey;
};

export function filterRestaurants(list: RestaurantSummary[], filter: RestaurantFilter) {
  const query = filter.query.trim().toLowerCase();
  const matches = list.filter(
    (r) =>
      (!query || [r.name, r.tagline, r.area, ...r.cuisines].join(" ").toLowerCase().includes(query)) &&
      (!filter.cuisine || r.cuisines.includes(filter.cuisine)) &&
      (!filter.freeDelivery || r.deliveryFee === 0) &&
      (!filter.openNow || r.isOpen),
  );
  switch (filter.sort) {
    case "rating":
      return matches.sort((a, b) => b.rating - a.rating);
    case "fastest":
      return matches.sort((a, b) => a.etaMinutes[0] - b.etaMinutes[0]);
    case "fee":
      return matches.sort((a, b) => a.deliveryFee - b.deliveryFee);
    default:
      return matches;
  }
}
