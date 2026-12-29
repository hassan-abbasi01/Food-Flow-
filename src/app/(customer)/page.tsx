import { ArrowRight, Banknote, MapPinned, Search, Store } from "lucide-react";
import Form from "next/form";
import Image from "next/image";
import Link from "next/link";
import { RestaurantCard } from "@/components/customer/restaurant-card";
import { Button, ButtonLink } from "@/components/ui/button";
import { cities, cityNames } from "@/lib/cities";
import { listRestaurants } from "@/server/data/restaurants";

/**
 * Wide cards take two columns, and use landscape photos so the food is not cut off.
 * Desktop has three full rows of four columns. Phones and tablets have five full rows of two.
 */
const cuisines = [
  { name: "Burgers", image: "burger-cheese", span: "col-span-2", wide: true },
  { name: "Biryani", image: "biryani" },
  { name: "Pasta", image: "pasta" },
  { name: "Asian", image: "noodles" },
  { name: "Healthy", image: "salad" },
  { name: "Chicken", image: "chicken", span: "col-span-2", wide: true },
  { name: "Pizza", image: "pizza", span: "lg:col-span-2" },
  { name: "Grill", image: "grill", span: "lg:col-span-2" },
];

const benefits = [
  { icon: MapPinned, title: "Follow your rider", text: "Watch the delivery on a live map" },
  { icon: Banknote, title: "Pay with cash", text: "Hand it over when the food arrives" },
  { icon: Store, title: "Local kitchens", text: `Restaurants from ${cityNames}` },
];

export default async function HomePage() {
  const restaurants = await listRestaurants();
  // Two from each city first, then others if a city has fewer.
  const open = restaurants.filter((r) => r.isOpen);
  const popular = [...new Set([...cities.flatMap((city) => open.filter((r) => r.city === city).slice(0, 2)), ...open])].slice(0, 4);

  return (
    <>
      <section className="mx-auto grid max-w-page items-center gap-10 px-4 py-12 sm:px-8 sm:py-16 lg:grid-cols-2 lg:py-20">
        <div className="animate-rise">
          <p className="eyebrow">Food delivery in {cityNames}</p>
          <h1 className="mt-5 text-5xl font-semibold lg:text-7xl">Delicious food, delivered fast</h1>
          <p className="mt-6 max-w-xl text-xl text-body lg:text-lead">Order from your favourite restaurants and follow the rider all the way to your door.</p>
          <Form action="/restaurants" role="search" className="mt-8 flex max-w-xl gap-2">
            <label className="flex min-w-0 flex-1 items-center gap-2 rounded-sm border border-line bg-white pl-4 has-focus-visible:outline-2 has-focus-visible:outline-accent-blue-info">
              <Search className="size-5 shrink-0 text-ink-soft" aria-hidden="true" />
              <span className="sr-only">Search for food or a restaurant</span>
              <input name="q" type="search" placeholder="Try biryani or pizza" className="h-12 w-full min-w-0 bg-transparent outline-none" />
            </label>
            <Button type="submit" size="lg">Find food</Button>
          </Form>
          <p className="mt-5 flex flex-wrap gap-x-5 gap-y-2 text-sm text-ink-soft">
            Browse by city:
            {cities.map((city) => <Link key={city} href={`/restaurants?city=${city}`} className="font-medium text-ink underline underline-offset-4">{city}</Link>)}
          </p>
        </div>
        <div className="relative aspect-video overflow-hidden rounded-md bg-ink lg:aspect-square">
          <Image
            src="/images/hero-burger.jpg"
            alt="Tall burger with lettuce, tomato and melted cheese"
            fill
            preload
            sizes="(min-width: 992px) 50vw, 100vw"
            className="object-cover"
          />
        </div>
      </section>

      <section aria-label="Why FoodFlow" className="border-y border-line">
        <ul className="mx-auto grid max-w-page gap-6 px-4 py-8 sm:grid-cols-3 sm:px-8">
          {benefits.map(({ icon: Icon, title, text }) => (
            <li key={title} className="flex items-center gap-4">
              <Icon className="size-8 shrink-0" strokeWidth={1.5} aria-hidden="true" />
              <div>
                <p className="font-medium">{title}</p>
                <p className="text-sm text-ink-soft">{text}</p>
              </div>
            </li>
          ))}
        </ul>
      </section>

      <div className="mx-auto max-w-page px-4 sm:px-8">
        <section className="pt-20">
          <p className="eyebrow">Cuisines</p>
          <h2 className="mt-4 text-3xl font-semibold sm:text-4xl">What are you craving?</h2>
          <ul className="mt-8 grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4 lg:gap-5">
            {cuisines.map(({ name, image, span, wide }) => (
              <li key={name} className={span}>
                {/* The dark background keeps the name readable if a photo cannot load. */}
                <Link href={`/restaurants?cuisine=${name}`} className="group relative isolate flex h-44 items-end justify-between gap-2 overflow-hidden rounded-[20px] bg-ink-strong p-4 text-white sm:h-60 sm:p-6 lg:h-72">
                  <Image
                    src={`/images/${image}.jpg`}
                    alt=""
                    fill
                    sizes={`(min-width: 992px) ${span ? "50vw" : "25vw"}, ${wide ? "100vw" : "50vw"}`}
                    className="-z-20 object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                  />
                  <span className="absolute inset-0 -z-10 bg-linear-to-t from-black/85 via-black/30 via-50% to-transparent to-80%" />
                  <span className="text-xl font-bold sm:text-3xl">{name}</span>
                  <span className="grid size-9 shrink-0 place-items-center rounded-full border border-white/30 bg-white/20 backdrop-blur-md transition-colors group-hover:bg-white group-hover:text-ink sm:size-11">
                    <ArrowRight className="size-4 sm:size-5" aria-hidden="true" />
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </section>

        <section className="pt-20">
          <p className="eyebrow">Ready to order</p>
          <div className="mt-4 flex flex-wrap items-end justify-between gap-x-4 gap-y-2">
            <h2 className="text-3xl font-semibold sm:text-4xl">Popular restaurants</h2>
            <Link href="/restaurants" className="flex items-center gap-1.5 py-2 font-medium whitespace-nowrap underline underline-offset-4">
              View all <ArrowRight className="size-4" aria-hidden="true" />
            </Link>
          </div>
          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {popular.map((restaurant) => <RestaurantCard key={restaurant.slug} restaurant={restaurant} />)}
          </div>
        </section>

        <section className="mt-20 grid overflow-hidden rounded-md bg-ink text-white sm:grid-cols-2">
          <div className="p-8 lg:p-16">
            <p className="eyebrow">Live tracking</p>
            <h2 className="mt-4 text-3xl font-semibold sm:text-4xl">Know where dinner is</h2>
            <p className="mt-4 max-w-md text-white/80">Every step is on one screen, from the kitchen to your street. You see your rider move on the map.</p>
            <ButtonLink href="/orders" variant="outline" size="lg" className="mt-8">Track my order <ArrowRight /></ButtonLink>
          </div>
          <div className="relative hidden sm:block">
            <Image src="/images/burger-zinger.jpg" alt="" fill sizes="50vw" className="object-cover" />
          </div>
        </section>
      </div>
    </>
  );
}
