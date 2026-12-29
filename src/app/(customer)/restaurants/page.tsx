import type { Metadata } from "next";
import { RestaurantBrowser } from "@/components/customer/restaurant-browser";
import { cityNames } from "@/lib/cities";
import { filterFromParams } from "@/lib/restaurant-filter";
import { listRestaurants } from "@/server/data/restaurants";

export const metadata: Metadata = { title: "Restaurants" };

export default async function RestaurantsPage({ searchParams }: PageProps<"/restaurants">) {
  const [params, restaurants] = await Promise.all([searchParams, listRestaurants()]);
  const single = Object.entries(params).map(([key, value]) => [key, (Array.isArray(value) ? value[0] : value) ?? ""]);
  const initial = filterFromParams(new URLSearchParams(single));

  return (
    <div className="mx-auto max-w-page px-4 pt-10 sm:px-8">
      <h1 className="text-3xl font-semibold sm:text-4xl">Restaurants in {initial.city ?? cityNames}</h1>
      {/* A new key resets the filters when a link opens a different search. */}
      <RestaurantBrowser key={JSON.stringify(initial)} restaurants={restaurants} initial={initial} />
    </div>
  );
}
