"use client";

import { CircleCheck, House, Navigation, Store } from "lucide-react";
import { useState } from "react";
import { DeliveryMap } from "@/components/map/delivery-map";
import { useDemoRider } from "@/components/map/use-demo-rider";
import { DemoBadge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useToast } from "@/components/ui/toast";
import { cn } from "@/lib/cn";
import { formatMoney } from "@/lib/money";
import type { LatLng, TrackedOrder } from "@/lib/types";

/** What the rider does next. Module 8 sends each step to the server. */
const steps = [
  { action: "I am at the restaurant", heading: "Ride to the restaurant" },
  { action: "Confirm pickup", heading: "Collect the food" },
  { action: "Start delivery", heading: "Check the order, then leave" },
  { action: "Confirm delivery", heading: "Ride to the customer" },
];

const directionsUrl = (from: LatLng, to: LatLng) =>
  `https://www.openstreetmap.org/directions?engine=fossgis_osrm_car&route=${from.join(",")};${to.join(",")}`;

function ActiveDelivery({ order }: { order: TrackedOrder }) {
  const [step, setStep] = useState(3);
  const { position, ahead, minutes, remainingKm } = useDemoRider(order.route);
  const toast = useToast();
  const cash = order.lines.reduce((sum, line) => sum + line.quantity * line.unitPrice, order.deliveryFee);
  const finished = step === steps.length;

  if (finished) {
    return (
      <section className="rounded-3xl bg-white p-8 text-center shadow-card">
        <CircleCheck className="mx-auto size-14 text-good" strokeWidth={1.5} aria-hidden="true" />
        <h2 className="mt-4 text-2xl font-bold">Delivery finished</h2>
        <p className="mt-2 text-ink-soft">Demo only. Nothing was saved.</p>
        <Button variant="outline" className="mt-6" onClick={() => setStep(0)}>Replay the delivery</Button>
      </section>
    );
  }

  const toCustomer = step >= 2;
  const places = [
    { icon: Store, label: "Pick up from", name: order.restaurant.name, address: order.restaurant.address, active: !toCustomer },
    { icon: House, label: "Deliver to", name: order.customer.name, address: order.customer.address, active: toCustomer },
  ];

  return (
    <section className="overflow-hidden rounded-3xl bg-white shadow-card lg:grid lg:grid-cols-[1.4fr_1fr]">
      <div className="relative isolate h-80 lg:h-auto lg:min-h-[34rem]">
        <DeliveryMap restaurant={order.restaurant} customer={order.customer} rider={{ name: "You", position: step === 3 ? position : order.route[0] }} route={order.route} ahead={step === 3 ? ahead : order.route} />
        <div className="absolute bottom-7 left-3 z-[1000]"><DemoBadge>Demo mode: not real GPS</DemoBadge></div>
      </div>
      <div className="p-5 sm:p-6">
        <p className="text-sm text-ink-soft">Order #{order.id}</p>
        <h2 className="mt-1 text-2xl font-bold">{steps[step].heading}</h2>
        {step === 3 && <p className="mt-1 text-ink-soft">About {minutes} min, {remainingKm.toFixed(1)} km left (estimate)</p>}
        <div className="mt-4 flex gap-1.5" role="img" aria-label={`Step ${step + 1} of ${steps.length}`}>
          {steps.map((item, i) => <span key={item.action} className={cn("h-1.5 flex-1 rounded-full", i <= step ? "bg-brand-600" : "bg-line")} />)}
        </div>
        <ol className="mt-6 space-y-4">
          {places.map(({ icon: Icon, label, name, address, active }) => (
            <li key={label} className={cn("flex gap-4", !active && "opacity-65")}>
              <span className={cn("grid size-11 shrink-0 place-items-center rounded-full", active ? "bg-brand-600 text-white" : "bg-ink/8")}><Icon className="size-5" aria-hidden="true" /></span>
              <div><p className="text-sm text-ink-soft">{label}</p><p className="font-bold">{name}</p><p className="text-sm">{address}</p></div>
            </li>
          ))}
        </ol>
        <p className="mt-5 rounded-xl bg-paper px-4 py-3 text-sm"><span className="font-semibold">Customer note:</span> {order.customer.note}</p>
        <p className="mt-4 flex items-baseline justify-between border-t border-line pt-4"><span className="text-ink-soft">Cash to collect</span><span className="text-2xl font-bold">{formatMoney(cash)}</span></p>
        <div className="mt-5 grid gap-3">
          <Button size="lg" onClick={() => setStep(step + 1)}>{steps[step].action}</Button>
          {toCustomer && (
            <a href={directionsUrl(position, order.customer.position)} target="_blank" rel="noreferrer" className="inline-flex h-12 items-center justify-center gap-2 rounded-xl border border-line font-semibold hover:border-ink/40">
              <Navigation className="size-4" aria-hidden="true" /> Open directions
            </a>
          )}
          <Button variant="danger" onClick={() => toast("Failed delivery reports arrive in Module 8.")}>Report a problem</Button>
        </div>
      </div>
    </section>
  );
}

export function RiderConsole({ order }: { order: TrackedOrder }) {
  const [online, setOnline] = useState(true);
  return (
    <>
      <button
        type="button"
        role="switch"
        aria-checked={online}
        onClick={() => setOnline(!online)}
        className={cn("mb-5 flex w-full items-center justify-between rounded-3xl px-6 py-5 text-left text-white transition-colors", online ? "bg-good" : "bg-char-soft")}
      >
        <span><span className="block font-display text-2xl font-bold">{online ? "You are online" : "You are offline"}</span><span className="text-sm text-white/85">{online ? "Tap to stop getting orders" : "Tap to start getting orders"}</span></span>
        <span className="flex h-9 w-16 shrink-0 items-center rounded-full bg-black/25 p-1"><span className={cn("size-7 rounded-full bg-white transition-transform", online && "translate-x-7")} /></span>
      </button>
      {online ? <ActiveDelivery order={order} /> : (
        <section className="rounded-3xl bg-white px-6 py-14 text-center shadow-card"><h2 className="text-2xl font-bold">Take a break</h2><p className="mt-2 text-ink-soft">You will not get delivery requests while you are offline.</p></section>
      )}
    </>
  );
}
