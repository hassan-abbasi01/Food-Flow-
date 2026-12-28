import { ArrowRight, Banknote, MapPinned, Search, Store } from "lucide-react";
import Form from "next/form";
import Image from "next/image";
import Link from "next/link";
import { RestaurantCard } from "@/components/customer/restaurant-card";
import { Button, ButtonLink } from "@/components/ui/button";
import { listRestaurants } from "@/server/data/restaurants";

const cuisines = [
  { name: "Burgers", image: "burger-classic" },
  { name: "Pizza", image: "pizza-garden" },
  { name: "Biryani", image: "biryani" },
  { name: "Chicken", image: "chicken" },
  { name: "Pasta", image: "pasta" },
  { name: "Asian", image: "noodles" },
  { name: "Grill", image: "grill" },
  { name: "Healthy", image: "salad" },
];

const benefits = [
  { icon: MapPinned, title: "Follow your rider", text: "Watch the delivery on a live map" },
  { icon: Banknote, title: "Pay with cash", text: "Hand it over when the food arrives" },
  { icon: Store, title: "Local kitchens", text: "Restaurants from across Islamabad" },
];

export default async function HomePage() {
  const restaurants = await listRestaurants();
  const popular = restaurants.filter((r) => r.isOpen).slice(0, 4);

  return (
    <>
      <section className="relative isolate overflow-hidden bg-[#040303] text-white">
        <div className="absolute inset-y-0 right-0 -z-10 w-full lg:w-[58%]">
          <Image
            src="/images/hero-burger.jpg"
            alt="Tall burger with lettuce, tomato and melted cheese"
            fill
            preload
            sizes="(min-width: 1024px) 58vw, 100vw"
            className="object-cover object-[50%_60%] opacity-35 lg:opacity-100"
          />
          <div className="absolute inset-y-0 left-0 hidden w-1/3 bg-linear-to-r from-[#040303] to-transparent lg:block" />
        </div>
        <div className="mx-auto max-w-7xl px-4 py-20 sm:px-6 sm:py-24 lg:py-32">
          <div className="max-w-xl animate-rise">
            <h1 className="text-5xl leading-[1.02] font-extrabold tracking-tight sm:text-6xl lg:text-7xl">
              Delicious food, delivered <span className="text-brand-500">fast</span>
            </h1>
            <p className="mt-5 max-w-md text-lg text-white/80">Order from your favourite restaurants and follow the rider all the way to your door.</p>
            <Form action="/restaurants" role="search" className="mt-8 flex max-w-lg gap-2 rounded-2xl bg-white p-2">
              <label className="flex min-w-0 flex-1 items-center gap-2 pl-3 text-ink">
                <Search className="size-5 shrink-0 text-ink-soft" aria-hidden="true" />
                <span className="sr-only">Search for food or a restaurant</span>
                <input name="q" type="search" placeholder="Try biryani or pizza" className="h-11 w-full min-w-0 bg-transparent outline-none" />
              </label>
              <Button type="submit">Find food</Button>
            </Form>
          </div>
        </div>
      </section>

      <section aria-label="Why FoodFlow AI" className="border-b border-line bg-white">
        <ul className="mx-auto grid max-w-7xl gap-6 px-4 py-7 sm:grid-cols-3 sm:px-6">
          {benefits.map(({ icon: Icon, title, text }) => (
            <li key={title} className="flex items-center gap-4">
              <Icon className="size-8 shrink-0 text-brand-600" strokeWidth={1.75} aria-hidden="true" />
              <div>
                <p className="font-bold">{title}</p>
                <p className="text-sm text-ink-soft">{text}</p>
              </div>
            </li>
          ))}
        </ul>
      </section>

      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <section className="pt-14">
          <h2 className="text-3xl font-extrabold tracking-tight">What are you craving?</h2>
          <ul className="-mx-4 mt-6 flex gap-5 scrollbar-none overflow-x-auto px-4 pb-2 sm:mx-0 sm:px-0 lg:justify-between">
            {cuisines.map(({ name, image }) => (
              <li key={name} className="shrink-0">
                <Link href={`/restaurants?cuisine=${name}`} className="group block w-24 text-center text-sm font-semibold sm:w-28">
                  <span className="relative block aspect-square overflow-hidden rounded-full bg-char">
                    <Image src={`/images/${image}.jpg`} alt="" fill sizes="112px" className="object-cover transition duration-500 group-hover:scale-110" />
                  </span>
                  <span className="mt-3 block group-hover:text-brand-600">{name}</span>
                </Link>
              </li>
            ))}
          </ul>
        </section>

        <section className="pt-14">
          <div className="flex items-end justify-between gap-4">
            <h2 className="text-3xl font-extrabold tracking-tight">Popular restaurants</h2>
            <Link href="/restaurants" className="flex items-center gap-1.5 py-2 font-semibold whitespace-nowrap text-brand-700 hover:underline">
              View all <ArrowRight className="size-4" aria-hidden="true" />
            </Link>
          </div>
          <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {popular.map((restaurant) => <RestaurantCard key={restaurant.slug} restaurant={restaurant} />)}
          </div>
        </section>

        <section className="relative isolate mt-16 overflow-hidden rounded-3xl bg-brand-600 text-white">
          <div className="max-w-xl p-8 sm:p-12">
            <h2 className="text-3xl font-extrabold tracking-tight sm:text-4xl">Know where dinner is</h2>
            <p className="mt-3 text-white/90">Every step is on one screen, from the kitchen to your street. Open the sample order to see it move.</p>
            <ButtonLink href="/orders/FF12345" variant="dark" size="lg" className="mt-6">See live tracking <ArrowRight /></ButtonLink>
          </div>
          <div className="absolute inset-y-0 right-0 -z-10 hidden w-2/5 md:block">
            <Image src="/images/burger-zinger.jpg" alt="" fill sizes="40vw" className="object-cover" />
            <div className="absolute inset-0 bg-linear-to-r from-brand-600 to-transparent to-60%" />
          </div>
        </section>
      </div>
    </>
  );
}
