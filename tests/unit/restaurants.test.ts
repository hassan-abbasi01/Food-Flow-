import { existsSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { formatCompact, formatMoney } from "@/lib/money";
import { filterRestaurants, type RestaurantFilter } from "@/lib/restaurant-filter";
import { restaurants } from "@/mocks/restaurants";

const base: RestaurantFilter = { query: "", cuisine: null, freeDelivery: false, openNow: false, sort: "recommended" };
const names = (part: Partial<RestaurantFilter>) => filterRestaurants(restaurants, { ...base, ...part }).map((r) => r.name);

describe("restaurant filters", () => {
  it("searches names, cuisines and areas without caring about capitals", () => {
    expect(names({ query: "  BIRYANI " })).toEqual(["Dum & Daig"]);
    expect(names({ query: "e-11" })).toEqual(["Green Bowl"]);
  });
  it("combines filters", () => {
    expect(names({ freeDelivery: true, cuisine: "Pizza" })).toEqual(["Pizza Palace"]);
    expect(names({ openNow: true })).not.toContain("Charcoal Street");
  });
  it("sorts without changing the original list", () => {
    const before = restaurants.map((r) => r.slug);
    expect(names({ sort: "rating" })[0]).toBe("Dum & Daig");
    expect(restaurants.map((r) => r.slug)).toEqual(before);
  });
});

describe("mock data", () => {
  it("has unique item ids and only uses images that exist", () => {
    const items = restaurants.flatMap((r) => r.menu);
    expect(new Set(items.map((i) => i.id)).size).toBe(items.length);
    for (const { image } of [...items, ...restaurants]) expect(existsSync(`public${image}`), image).toBe(true);
  });
});

describe("money", () => {
  it("formats rupees", () => {
    expect(formatMoney(125000)).toBe("Rs. 125,000");
    expect(formatCompact(7500)).toBe("7.5K");
    expect(formatCompact(0)).toBe("0");
  });
});
