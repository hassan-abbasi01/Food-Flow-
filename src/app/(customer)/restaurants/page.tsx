import type { Metadata } from "next";
import { RestaurantBrowser } from "@/components/customer/restaurant-browser";
import { filterFromParams } from "@/lib/restaurant-filter";
import { listRestaurants } from "@/server/data/restaurants";

export const metadata: Metadata = { title: "Restaurants" };

export default async function RestaurantsPage({ searchParams }: PageProps<"/restaurants">) {
  const [params, restaurants] = await Promise.all([searchParams, listRestaurants()]);
  const single = Object.entries(params).map(([key, value]) => [key, (Array.isArray(value) ? value[0] : value) ?? ""]);
  const initial = filterFromParams(new URLSearchParams(single));

  return (
    <div className="mx-auto max-w-7xl px-4 pt-10 sm:px-6">
      <h1 className="text-4xl font-extrabold tracking-tight">Restaurants in Islamabad</h1>
      {/* A new key resets the filters when a link opens a different search. */}
      <RestaurantBrowser key={JSON.stringify(initial)} restaurants={restaurants} initial={initial} />
    </div>
  );
}
