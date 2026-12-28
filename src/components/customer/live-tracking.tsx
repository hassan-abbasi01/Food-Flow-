"use client";

import { DeliveryMap } from "@/components/map/delivery-map";
import { useDemoRider } from "@/components/map/use-demo-rider";
import { DemoBadge } from "@/components/ui/badge";
import type { TrackedOrder } from "@/lib/types";

export function LiveTracking({ order }: { order: TrackedOrder }) {
  const { position, ahead, minutes, remainingKm } = useDemoRider(order.route);
  return (
    <section aria-label="Live map" className="relative isolate h-[26rem] overflow-hidden rounded-3xl shadow-card lg:h-full lg:min-h-[30rem]">
      <DeliveryMap restaurant={order.restaurant} customer={{ name: "Your address", position: order.customer.position }} rider={{ name: order.rider.name, position }} route={order.route} ahead={ahead} />
      <div className="absolute top-4 right-4 z-[1000] rounded-2xl bg-white px-5 py-3 text-center shadow-lift">
        <p className="text-sm text-ink-soft">Estimated arrival</p>
        <p className="text-3xl font-bold">{minutes > 0 ? `${minutes} min` : "Now"}</p>
        <p className="text-xs text-ink-soft">{remainingKm.toFixed(1)} km away</p>
      </div>
      <div className="absolute bottom-7 left-4 z-[1000]"><DemoBadge>Demo mode: simulated rider</DemoBadge></div>
    </section>
  );
}
