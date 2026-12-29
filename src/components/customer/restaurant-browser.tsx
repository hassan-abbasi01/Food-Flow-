"use client";

import { Search } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { cities, type City } from "@/lib/cities";
import { cn } from "@/lib/cn";
import { emptyFilter, filterRestaurants, filterToParams, type RestaurantFilter, type SortKey } from "@/lib/restaurant-filter";
import type { RestaurantSummary } from "@/lib/types";
import { RestaurantCard } from "./restaurant-card";


function Chip({ active, onClick, children }: { active: boolean; onClick: () => void; children: string }) {
  return (
    <button
      type="button"
      aria-pressed={active}
      onClick={onClick}
      className={cn("h-10 shrink-0 rounded-sm border px-4 text-sm font-medium transition", active ? "border-ink bg-ink text-white" : "border-line bg-white hover:border-ink")}
    >
      {children}
    </button>
  );
}

export function RestaurantBrowser({ restaurants, initial }: { restaurants: RestaurantSummary[]; initial: RestaurantFilter }) {
  const [filter, setFilter] = useState(initial);
  function apply(next: RestaurantFilter) {
    setFilter(next);
    // Updates the address without asking the server again.
    const params = filterToParams(next);
    window.history.replaceState(null, "", params ? `/restaurants?${params}` : "/restaurants");
  }
  const change = (part: Partial<RestaurantFilter>) => apply({ ...filter, ...part });
  const cuisines = [...new Set(restaurants.flatMap((r) => r.cuisines))].sort();
  const results = filterRestaurants(restaurants, filter);

  return (
    <>
      <div className="mt-6 flex flex-col gap-3 sm:flex-row">
        <label className="relative flex-1">
          <span className="sr-only">Search by restaurant, food or area</span>
          <Search className="absolute top-1/2 left-4 size-5 -translate-y-1/2 text-ink-soft" aria-hidden="true" />
          <input
            type="search"
            value={filter.query}
            onChange={(event) => change({ query: event.target.value })}
            placeholder="Search by restaurant, food or area"
            className="h-12.5 w-full rounded-sm border border-line bg-white pr-4 pl-12"
          />
        </label>
        <label className="flex items-center gap-3 text-sm font-medium">
          City
          <select value={filter.city ?? ""} onChange={(event) => change({ city: (event.target.value || null) as City | null })} className="h-12.5 flex-1 rounded-sm border border-line bg-white px-4 text-base font-normal">
            <option value="">Both cities</option>
            {cities.map((city) => <option key={city}>{city}</option>)}
          </select>
        </label>
        <label className="flex items-center gap-3 text-sm font-medium">
          Sort by
          <select value={filter.sort} onChange={(event) => change({ sort: event.target.value as SortKey })} className="h-12.5 flex-1 rounded-sm border border-line bg-white px-4 text-base font-normal">
            <option value="recommended">Recommended</option>
            <option value="rating">Highest rated</option>
            <option value="fastest">Fastest</option>
          </select>
        </label>
      </div>
      <div className="-mx-4 mt-4 flex gap-2 scrollbar-none overflow-x-auto px-4 py-1 sm:mx-0 sm:flex-wrap sm:px-0" role="group" aria-label="Filters">
        <Chip active={filter.openNow} onClick={() => change({ openNow: !filter.openNow })}>Open now</Chip>
        <Chip active={filter.freeDelivery} onClick={() => change({ freeDelivery: !filter.freeDelivery })}>Free delivery</Chip>
        <Chip active={filter.topRated} onClick={() => change({ topRated: !filter.topRated })}>Rated 4.5 or more</Chip>
        <span className="mx-1 w-px shrink-0 bg-line" />
        {cuisines.map((cuisine) => (
          <Chip key={cuisine} active={filter.cuisine === cuisine} onClick={() => change({ cuisine: filter.cuisine === cuisine ? null : cuisine })}>{cuisine}</Chip>
        ))}
      </div>
      <p role="status" className="mt-6 text-sm text-ink-soft">{results.length} {results.length === 1 ? "restaurant" : "restaurants"}</p>
      {results.length > 0 ? (
        <div className="mt-4 grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {results.map((restaurant) => <RestaurantCard key={restaurant.slug} restaurant={restaurant} />)}
        </div>
      ) : (
        <div className="mt-4 rounded-md bg-white px-6 py-16 text-center border border-line">
          <h2 className="text-xl font-medium">No restaurants match</h2>
          <p className="mt-2 text-ink-soft">Try a shorter search or remove a filter.</p>
          <Button className="mt-6" variant="outline" onClick={() => apply(emptyFilter)}>Clear filters</Button>
        </div>
      )}
    </>
  );
}
