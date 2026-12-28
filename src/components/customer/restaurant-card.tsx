import { Clock, Star } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { formatMoney } from "@/lib/money";
import type { RestaurantSummary } from "@/lib/types";

export function RestaurantCard({ restaurant: r }: { restaurant: RestaurantSummary }) {
  return (
    <Link href={`/restaurants/${r.slug}`} className="group block overflow-hidden rounded-2xl bg-white shadow-card transition duration-300 hover:-translate-y-1 hover:shadow-lift">
      <div className="relative aspect-[16/10] overflow-hidden bg-char">
        <Image
          src={r.image}
          alt=""
          fill
          sizes="(min-width: 1024px) 300px, (min-width: 640px) 50vw, 100vw"
          className={`object-cover transition duration-500 group-hover:scale-105 ${r.isOpen ? "" : "opacity-45 grayscale"}`}
        />
        {!r.isOpen && <span className="absolute inset-0 grid place-items-center text-lg font-bold text-white">Closed now</span>}
        {r.deliveryFee === 0 && <span className="absolute top-3 left-3 rounded-lg bg-brand-600 px-2.5 py-1 text-xs font-bold text-white">Free delivery</span>}
      </div>
      <div className="p-4">
        <div className="flex items-start justify-between gap-3">
          <h3 className="text-lg leading-tight font-bold">{r.name}</h3>
          <span className="flex items-center gap-1 text-sm font-bold">
            <Star className="size-4 fill-amber-400 text-amber-400" aria-hidden="true" />
            {r.rating === null ? "New" : <><span className="sr-only">Rated</span>{r.rating}</>}
          </span>
        </div>
        <p className="mt-1 truncate text-sm text-ink-soft">{r.cuisines.join(", ")}</p>
        <div className="mt-3 flex items-center justify-between text-sm text-ink-soft">
          <span className="flex items-center gap-1.5"><Clock className="size-4" aria-hidden="true" />{r.etaMinutes[0]} to {r.etaMinutes[1]} min</span>
          <span>{r.deliveryFee === 0 ? "Free" : formatMoney(r.deliveryFee)}</span>
        </div>
      </div>
    </Link>
  );
}
