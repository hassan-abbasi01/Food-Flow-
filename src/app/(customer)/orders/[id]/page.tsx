import { MapPin, Phone, Star } from "lucide-react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { RiderAvatar } from "@/components/brand/rider-avatar";
import { ReviewForm } from "@/components/customer/review-form";
import { DeliveryMap } from "@/components/map/delivery-map";
import { ActionButton } from "@/components/ui/action-button";
import { AutoRefresh } from "@/components/ui/auto-refresh";
import { OrderTimeline } from "@/components/ui/order-timeline";
import { formatTime, orderCode } from "@/lib/format";
import { formatMoney } from "@/lib/money";
import { isFinished } from "@/lib/order-state";
import type { OrderStatus } from "@/lib/types";
import { cancelMyOrder } from "@/server/actions";
import { getTrackedOrder } from "@/server/services/tracking";
import { requirePageRole } from "@/server/session";

export const metadata: Metadata = { title: "Track your order" };

const headline: Record<OrderStatus, string> = {
  PENDING: "Waiting for the restaurant",
  ACCEPTED: "Your order is confirmed",
  PREPARING: "Your food is being prepared",
  READY_FOR_PICKUP: "Your food is ready for pickup",
  PICKED_UP: "Your rider has the food",
  OUT_FOR_DELIVERY: "Your food is on the way",
  DELIVERED: "Delivered. Enjoy your meal",
  REJECTED: "The restaurant could not take this order",
  CANCELLED: "This order was cancelled",
  DELIVERY_FAILED: "This delivery was not completed",
};
const card = "rounded-md bg-white p-5 border border-line sm:p-8";

export default async function OrderPage({ params }: PageProps<"/orders/[id]">) {
  const { id } = await params;
  const user = await requirePageRole(`/orders/${id}`, "CUSTOMER", "ADMIN");
  const tracked = await getTrackedOrder(user, id);
  if (!tracked) notFound();
  const { order, assignment, live } = tracked;
  const finished = isFinished(order.status);
  const rider = assignment?.rider;
  const reason = order.history.at(-1)?.note;

  return (
    <div className="mx-auto max-w-page space-y-6 px-4 pt-8 sm:px-8">
      {!finished && <AutoRefresh seconds={live ? 6 : 10} />}
      <section className={card}>
        <div className="mb-7 flex flex-wrap items-start justify-between gap-3">
          <div>
            <h1 className="text-3xl font-semibold sm:text-4xl">{headline[order.status]}</h1>
            <p className="mt-1 text-ink-soft">Order #{orderCode(order.number)} from {order.restaurant.name}</p>
            {finished && reason && <p className="mt-2 font-medium">Reason: {reason}</p>}
          </div>
          {order.status === "PENDING" && user.role === "CUSTOMER" && (
            <ActionButton variant="outline" action={cancelMyOrder.bind(null, order.id)} success="Order cancelled" confirm="Cancel this order?">Cancel order</ActionButton>
          )}
        </div>
        <OrderTimeline status={order.status} history={order.history} />
      </section>

      <div className={finished ? "grid items-start gap-6 lg:grid-cols-2" : "grid gap-6 lg:grid-cols-[1fr_22rem]"}>
        {!finished && (
          <section aria-label="Live map" className="relative isolate h-[26rem] overflow-hidden rounded-md border border-line lg:h-full lg:min-h-[30rem]">
            <DeliveryMap
              restaurant={{ name: order.restaurant.name, position: [order.restaurant.lat, order.restaurant.lng] }}
              customer={{ name: "Your address", position: [order.lat, order.lng] }}
              rider={live && rider ? { name: rider.user.name, position: live.position } : undefined}
              ahead={live?.ahead}
            />
            <div role="status" className="absolute top-4 right-4 z-[1000] max-w-56 rounded-md bg-white px-5 py-3 text-center shadow-lift">
              {live?.etaMinutes ? (
                <>
                  <p className="text-sm text-ink-soft">Estimated arrival</p>
                  <p className="text-3xl font-medium">{live.etaMinutes} min</p>
                  <p className="text-xs text-ink-soft">{(live.metresLeft! / 1000).toFixed(1)} km by road</p>
                </>
              ) : (
                <p className="text-sm font-medium">{!rider ? "Your rider will show here" : !live ? "Waiting for the rider's location" : live.stale ? `Rider last seen at ${formatTime(live.updatedAt)}` : "Arrival estimate is not available now"}</p>
              )}
            </div>
          </section>
        )}
        <div className="space-y-6">
          {rider && (
            <section className={card}>
              <h2 className="text-xl font-medium">Your rider</h2>
              <div className="mt-4 flex items-center gap-4">
                <RiderAvatar className="size-18 shrink-0" />
                <div>
                  <p className="text-xl font-medium">{rider.user.name}</p>
                  <p className="flex items-center gap-1.5 text-sm text-ink-soft"><Star className="size-4 fill-accent-yellow text-accent-yellow" aria-hidden="true" />{rider.ratingCount ? (rider.ratingSum / rider.ratingCount).toFixed(1) : "New"} ({rider._count.assignments} deliveries)</p>
                  <p className="text-sm text-ink-soft">{rider.vehicle}, {rider.plate}</p>
                </div>
              </div>
              {!finished && <a href={`tel:${rider.phone}`} className="mt-5 inline-flex h-11 w-full items-center justify-center gap-2 rounded-sm border border-line text-sm font-medium hover:border-ink"><Phone className="size-4" aria-hidden="true" /> Call rider</a>}
            </section>
          )}
          <section className={card}>
            <h2 className="text-xl font-medium">Order details</h2>
            <p className="mt-3 flex gap-2 text-sm text-ink-soft"><MapPin className="size-5 shrink-0 text-ink" aria-hidden="true" />{order.addressLine}, {order.area}, {order.city}</p>
            <ul className="mt-4 space-y-2 border-t border-line pt-4 text-sm">
              {order.items.map((item) => (
                <li key={item.id} className="flex justify-between gap-3"><span>{item.quantity} × {item.name}{item.options.length > 0 && <span className="block text-xs text-ink-soft">{item.options.join(", ")}</span>}</span><span className="whitespace-nowrap">{formatMoney(item.quantity * item.unitPrice)}</span></li>
              ))}
              <li className="flex justify-between text-ink-soft"><span>Delivery fee</span><span>{order.deliveryFee ? formatMoney(order.deliveryFee) : "Free"}</span></li>
              <li className="flex justify-between pt-2 text-xl font-medium"><span>Total</span><span>{formatMoney(order.total)}</span></li>
            </ul>
            <p className="mt-2 text-sm text-ink-soft">Cash on delivery{order.payment?.status === "COLLECTED" ? ", paid" : ""}</p>
          </section>
        </div>
        {order.status === "DELIVERED" && user.role === "CUSTOMER" && (
          <section className={card}>
            <h2 className="mb-4 text-xl font-medium">{order.review ? "Your review" : "Rate your order"}</h2>
            {order.review ? <p>Food {order.review.foodRating} of 5, rider {order.review.riderRating} of 5. {order.review.comment}</p> : <ReviewForm orderId={order.id} />}
          </section>
        )}
      </div>
    </div>
  );
}
