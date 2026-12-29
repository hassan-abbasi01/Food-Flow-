import { House, Navigation, Phone, Store } from "lucide-react";
import { DeliveryMap } from "@/components/map/delivery-map";
import { ActionButton, ReasonButton } from "@/components/ui/action-button";
import { cn } from "@/lib/cn";
import { orderCode } from "@/lib/format";
import { distanceMetres } from "@/lib/geo";
import { formatMoney } from "@/lib/money";
import type { LatLng } from "@/lib/types";
import { reportFailure, riderStep } from "@/server/actions";
import type { getRiderHome } from "@/server/services/riders";
import type { getLiveDelivery } from "@/server/services/tracking";
import { Countdown } from "./countdown";

type Assignment = NonNullable<Awaited<ReturnType<typeof getRiderHome>>["assignment"]>;

/** Before accepting, the rider sees areas only, not the customer's name, phone or full address. */
export function OfferCard({ assignment: { id, expiresAt, order } }: { assignment: Assignment }) {
  const km = distanceMetres([order.restaurant.lat, order.restaurant.lng], [order.lat, order.lng]) / 1000;
  return (
    <section aria-label="Delivery request" className="animate-rise rounded-md border border-ink bg-white p-8 shadow-lift-strong">
      <p className="eyebrow"><Countdown until={expiresAt} /></p>
      <h2 className="mt-1 text-3xl font-medium">Earn {formatMoney(order.riderPayout)}</h2>
      <p className="mt-3">Pick up from <strong>{order.restaurant.name}</strong>, {order.restaurant.area}</p>
      <p>Deliver to <strong>{order.area}</strong>, {km.toFixed(1)} km away in a straight line</p>
      <div className="mt-6 grid grid-cols-2 gap-3">
        <ActionButton size="lg" variant="outline" action={riderStep.bind(null, "reject", id)}>Reject</ActionButton>
        <ActionButton size="lg" action={riderStep.bind(null, "accept", id)}>Accept</ActionButton>
      </div>
    </section>
  );
}

function currentStep({ arrivedAt, order }: Assignment) {
  if (order.status === "OUT_FOR_DELIVERY") return { number: 4, heading: "Ride to the customer", action: "Confirm delivery", step: "deliver" } as const;
  if (order.status === "PICKED_UP") return { number: 3, heading: "Check the order, then leave", action: "Start delivery", step: "start" } as const;
  if (arrivedAt) return { number: 2, heading: "Collect the food", action: "Confirm pickup", step: "pickup" } as const;
  return { number: 1, heading: "Ride to the restaurant", action: "I am at the restaurant", step: "arrive" } as const;
}

export function ActiveDelivery({ assignment, live }: { assignment: Assignment; live: Awaited<ReturnType<typeof getLiveDelivery>> }) {
  const { order } = assignment;
  const { restaurant } = order;
  const step = currentStep(assignment);
  const toCustomer = step.number > 2;
  const restaurantAt: LatLng = [restaurant.lat, restaurant.lng];
  const customerAt: LatLng = [order.lat, order.lng];
  const target = toCustomer ? customerAt : restaurantAt;
  const places = [
    { icon: Store, label: "Pick up from", name: restaurant.name, address: `${restaurant.address}`, phone: restaurant.phone, active: !toCustomer },
    { icon: House, label: "Deliver to", name: order.customerName, address: `${order.addressLine}, ${order.area}, ${order.city}`, phone: order.phone, active: toCustomer },
  ];

  return (
    <section aria-label="Active delivery" className="overflow-hidden rounded-md bg-white border border-line lg:grid lg:grid-cols-[1.4fr_1fr]">
      <div className="relative isolate h-80 lg:h-auto lg:min-h-[36rem]">
        <DeliveryMap restaurant={{ name: restaurant.name, position: restaurantAt }} customer={{ name: order.customerName, position: customerAt }} rider={live ? { name: "You", position: live.position } : undefined} ahead={live?.ahead} />
      </div>
      <div className="p-5 sm:p-8">
        <p className="text-sm text-ink-soft">Order #{orderCode(order.number)}</p>
        <h2 className="mt-1 text-2xl font-medium">{step.heading}</h2>
        {toCustomer && live?.etaMinutes && <p className="mt-1 text-ink-soft">About {live.etaMinutes} min, {(live.metresLeft! / 1000).toFixed(1)} km left (estimate)</p>}
        <div className="mt-4 flex gap-1.5" role="img" aria-label={`Step ${step.number} of 4`}>{[1, 2, 3, 4].map((n) => <span key={n} className={cn("h-1.5 flex-1 rounded-xs", n <= step.number ? "bg-ink" : "bg-line")} />)}</div>
        <ol className="mt-6 space-y-4">
          {places.map(({ icon: Icon, label, name, address, phone, active }) => (
            <li key={label} className="flex gap-4">
              <span className={cn("grid size-11 shrink-0 place-items-center rounded-full", active ? "bg-ink text-white" : "border border-line")}><Icon className="size-5" aria-hidden="true" /></span>
              <div className="flex-1"><p className="text-sm text-ink-soft">{label}</p><p className="font-medium">{name}</p><p className="text-sm">{address}</p></div>
              <a href={`tel:${phone}`} aria-label={`Call ${name}`} className="grid size-11 place-items-center rounded-full border border-line hover:border-ink"><Phone className="size-4" /></a>
            </li>
          ))}
        </ol>
        <ul className="mt-5 rounded-sm border border-line px-4 py-3 text-sm">{order.items.map((item) => <li key={item.id}>{item.quantity} × {item.name}{item.options.length > 0 && ` (${item.options.join(", ")})`}</li>)}</ul>
        {order.note && <p className="mt-3 rounded-sm border border-accent-yellow bg-white px-4 py-3 text-sm"><strong>Customer note:</strong> {order.note}</p>}
        <p className="mt-4 flex items-baseline justify-between border-t border-line pt-4"><span className="text-ink-soft">Cash to collect</span><span className="text-2xl font-medium">{formatMoney(order.payment?.status === "COD_PENDING" ? order.total : 0)}</span></p>
        <div className="mt-5 grid gap-3">
          <ActionButton size="lg" action={riderStep.bind(null, step.step, assignment.id)} confirm={step.step === "deliver" ? `Did you hand over the food and collect ${formatMoney(order.total)}?` : undefined} success={step.step === "deliver" ? "Delivery finished. Well done!" : undefined}>{step.action}</ActionButton>
          <a
            href={`https://www.openstreetmap.org/directions?engine=fossgis_osrm_car&route=${live ? live.position.join(",") : ""};${target.join(",")}`}
            target="_blank" rel="noreferrer"
            className="inline-flex h-12.5 items-center justify-center gap-2 rounded-sm border border-line font-medium hover:border-ink"
          >
            <Navigation className="size-4" aria-hidden="true" /> Open directions
          </a>
          {toCustomer && <ReasonButton variant="danger" title="Report a failed delivery" submit="Report failure" action={reportFailure.bind(null, assignment.id)}>I cannot deliver this order</ReasonButton>}
        </div>
      </div>
    </section>
  );
}
