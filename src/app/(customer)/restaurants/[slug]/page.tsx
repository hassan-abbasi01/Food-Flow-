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
      <section className="mx-auto grid max-w-page items-center gap-8 px-4 py-8 sm:grid-cols-2 sm:px-8 lg:py-12">
        <div className="animate-rise max-sm:order-last">
          <Badge tone={restaurant.isOpen ? "good" : "neutral"}>{restaurant.isOpen ? "Open now" : "Closed"}</Badge>
          <h1 className="mt-4 text-4xl font-semibold lg:text-5xl">{restaurant.name}</h1>
          <p className="mt-3 text-xl text-body">{restaurant.tagline}</p>
          <ul className="mt-6 flex flex-wrap gap-x-6 gap-y-2 text-sm font-medium [&_li]:flex [&_li]:items-center [&_li]:gap-2 [&_svg]:size-4">
            <li><Star className="fill-accent-yellow text-accent-yellow" aria-hidden="true" />{restaurant.rating === null ? "New restaurant" : `${restaurant.rating} (${restaurant.reviewCount} ${restaurant.reviewCount === 1 ? "review" : "reviews"})`}</li>
            <li><Clock aria-hidden="true" />{restaurant.etaMinutes[0]} to {restaurant.etaMinutes[1]} min</li>
            <li><MapPin aria-hidden="true" />{restaurant.area}</li>
          </ul>
        </div>
        <div className="relative aspect-video overflow-hidden rounded-md bg-ink">
          <Image src={restaurant.image} alt="" fill preload sizes="(min-width: 768px) 50vw, 100vw" className="object-cover" />
        </div>
      </section>
      <RestaurantMenu restaurant={restaurant} />
    </>
  );
}
