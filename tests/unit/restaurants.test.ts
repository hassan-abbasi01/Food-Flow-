import { existsSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { formatCompact, formatMoney } from "@/lib/money";
import { photos } from "@/lib/photos";
import { emptyFilter, filterFromParams, filterRestaurants, filterToParams, type RestaurantFilter } from "@/lib/restaurant-filter";
import type { RestaurantSummary } from "@/lib/types";

const make = (name: string, part: Partial<RestaurantSummary>): RestaurantSummary => ({ id: name, slug: name, name, tagline: "", cuisines: [], image: "", rating: 4, reviewCount: 1, etaMinutes: [20, 30], deliveryFee: 80, area: "F-7", city: "Islamabad", hours: "", isOpen: true, ...part });
const list = [make("Biryani Pot", { cuisines: ["Rice"], rating: 4.7 }), make("Pizza Oven", { cuisines: ["Pizza"], deliveryFee: 0, area: "E-11" }), make("New Grill", { rating: null, isOpen: false, city: "Rawalpindi", etaMinutes: [10, 20] })];
const names = (part: Partial<RestaurantFilter>) => filterRestaurants(list, { ...emptyFilter, ...part }).map((r) => r.name);

describe("restaurant filters", () => {
  it("searches without caring about capitals or spaces", () => {
    expect(names({ query: "  BIRYANI " })).toEqual(["Biryani Pot"]);
    expect(names({ query: "e-11" })).toEqual(["Pizza Oven"]);
  });
  it("combines filters and handles restaurants without reviews", () => {
    expect(names({ freeDelivery: true, cuisine: "Pizza" })).toEqual(["Pizza Oven"]);
    expect(names({ city: "Rawalpindi" })).toEqual(["New Grill"]);
    expect(names({ topRated: true })).toEqual(["Biryani Pot"]);
    expect(names({ openNow: true })).not.toContain("New Grill");
    expect(names({ sort: "rating" }).at(-1)).toBe("New Grill");
    expect(names({ sort: "fastest" })[0]).toBe("New Grill");
  });
  it("keeps every filter in the web address", () => {
    const filter: RestaurantFilter = { query: "a & b", city: "Rawalpindi", cuisine: "Pizza", freeDelivery: true, openNow: true, topRated: true, sort: "rating" };
    expect(filterFromParams(new URLSearchParams(filterToParams(filter)))).toEqual(filter);
    expect(filterFromParams(new URLSearchParams("sort=nonsense&city=Nowhere"))).toEqual(emptyFilter);
  });
});

it("has a file for every photo", () => {
  for (const photo of photos) expect(existsSync(`public${photo}`), photo).toBe(true);
});
it("formats rupees", () => {
  expect(formatMoney(125000)).toBe("Rs. 125,000");
  expect(formatCompact(7500)).toBe("7.5K");
});
