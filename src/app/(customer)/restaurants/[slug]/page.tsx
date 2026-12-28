import { Clock, MapPin, Star } from "lucide-react";
import type { Metadata } from "next";
import Image from "next/image";
import { notFound } from "next/navigation";
import { RestaurantMenu } from "@/components/customer/restaurant-menu";
import { Badge } from "@/components/ui/badge";
import { getRestaurant } from "@/server/data/restaurants";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const restaurant = await getRestaurant((await params).slug);
  return { title: restaurant?.name ?? "Restaurant not found" };
}

export default async function RestaurantPage({ params }: Props) {
  const restaurant = await getRestaurant((await params).slug);
  if (!restaurant) notFound();

  return (
    <>
      <section className="relative isolate overflow-hidden bg-char text-white">
        <Image src={restaurant.image} alt="" fill preload sizes="100vw" className="-z-20 object-cover" />
        <div className="absolute inset-0 -z-10 bg-linear-to-r from-black/90 via-black/65 to-black/20" />
        <div className="mx-auto max-w-7xl animate-rise px-4 py-12 sm:px-6 sm:py-16">
          <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
            <h1 className="text-4xl font-extrabold tracking-tight sm:text-5xl">{restaurant.name}</h1>
            <Badge tone={restaurant.isOpen ? "good" : "neutral"} className={restaurant.isOpen ? "" : "bg-white text-ink"}>{restaurant.isOpen ? "Open now" : "Closed"}</Badge>
          </div>
          <p className="mt-2 text-lg text-white/85">{restaurant.tagline}</p>
          <ul className="mt-5 flex flex-wrap gap-x-6 gap-y-2 text-sm font-medium [&_li]:flex [&_li]:items-center [&_li]:gap-2 [&_svg]:size-4">
            <li><Star className="fill-amber-400 text-amber-400" aria-hidden="true" />{restaurant.rating === null ? "New restaurant" : `${restaurant.rating} (${restaurant.reviewCount} ${restaurant.reviewCount === 1 ? "review" : "reviews"})`}</li>
            <li><Clock aria-hidden="true" />{restaurant.etaMinutes[0]} to {restaurant.etaMinutes[1]} min</li>
            <li><MapPin aria-hidden="true" />{restaurant.area}</li>
          </ul>
        </div>
      </section>
      <RestaurantMenu restaurant={restaurant} />
    </>
  );
}
