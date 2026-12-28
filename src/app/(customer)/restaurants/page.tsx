import type { Metadata } from "next";
import { RestaurantBrowser } from "@/components/customer/restaurant-browser";
import { listRestaurants } from "@/server/data/restaurants";

export const metadata: Metadata = { title: "Restaurants" };

type Search = Promise<Record<string, string | string[] | undefined>>;
const text = (value: string | string[] | undefined) => (Array.isArray(value) ? value[0] : value) ?? "";

export default async function RestaurantsPage({ searchParams }: { searchParams: Search }) {
  const [params, restaurants] = await Promise.all([searchParams, listRestaurants()]);
  const initial = { query: text(params.q), cuisine: text(params.cuisine) || null, freeDelivery: text(params.free) === "1" };

  return (
    <div className="mx-auto max-w-7xl px-4 pt-10 sm:px-6">
      <h1 className="text-4xl font-extrabold tracking-tight">Restaurants in Islamabad</h1>
      {/* A new key resets the filters when the web address changes. */}
      <RestaurantBrowser key={JSON.stringify(initial)} restaurants={restaurants} initial={initial} />
    </div>
  );
}
