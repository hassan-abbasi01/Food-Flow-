import type { RestaurantSummary } from "./types";

export type SortKey = "recommended" | "rating" | "fastest";
export type RestaurantFilter = {
  query: string;
  cuisine: string | null;
  freeDelivery: boolean;
  openNow: boolean;
  topRated: boolean;
  sort: SortKey;
};

export const emptyFilter: RestaurantFilter = {
  query: "", cuisine: null, freeDelivery: false, openNow: false, topRated: false, sort: "recommended",
};

/** Filters live in the web address, so a search can be shared or bookmarked. */
export function filterFromParams(params: URLSearchParams): RestaurantFilter {
  const sort = params.get("sort");
  return {
    query: (params.get("q") ?? "").slice(0, 60),
    cuisine: params.get("cuisine")?.slice(0, 30) || null,
    freeDelivery: params.get("free") === "1",
    openNow: params.get("open") === "1",
    topRated: params.get("top") === "1",
    sort: sort === "rating" || sort === "fastest" ? sort : "recommended",
  };
}

export function filterToParams(filter: RestaurantFilter): string {
  const params = new URLSearchParams();
  if (filter.query) params.set("q", filter.query);
  if (filter.cuisine) params.set("cuisine", filter.cuisine);
  if (filter.freeDelivery) params.set("free", "1");
  if (filter.openNow) params.set("open", "1");
  if (filter.topRated) params.set("top", "1");
  if (filter.sort !== "recommended") params.set("sort", filter.sort);
  return params.toString();
}

export function filterRestaurants(list: RestaurantSummary[], filter: RestaurantFilter) {
  const query = filter.query.trim().toLowerCase();
  const matches = list.filter(
    (r) =>
      (!query || [r.name, r.tagline, r.area, ...r.cuisines].join(" ").toLowerCase().includes(query)) &&
      (!filter.cuisine || r.cuisines.includes(filter.cuisine)) &&
      (!filter.freeDelivery || r.deliveryFee === 0) &&
      (!filter.openNow || r.isOpen) &&
      (!filter.topRated || (r.rating ?? 0) >= 4.5),
  );
  switch (filter.sort) {
    case "rating":
      return matches.sort((a, b) => (b.rating ?? 0) - (a.rating ?? 0));
    case "fastest":
      return matches.sort((a, b) => a.etaMinutes[0] - b.etaMinutes[0]);
    default:
      return matches;
  }
}
