import { MapPin, Phone, Star } from "lucide-react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { RiderAvatar } from "@/components/brand/rider-avatar";
import { LiveTracking } from "@/components/customer/live-tracking";
import { OrderTimeline } from "@/components/customer/order-timeline";
import { DemoBadge } from "@/components/ui/badge";
import { ComingSoonButton } from "@/components/ui/toast";
import { formatMoney } from "@/lib/money";
import { getOrder } from "@/server/data/orders";

export const metadata: Metadata = { title: "Track your order" };

export default async function OrderPage({ params }: { params: Promise<{ id: string }> }) {
  const order = await getOrder((await params).id);
  if (!order) notFound();
  const subtotal = order.lines.reduce((sum, line) => sum + line.quantity * line.unitPrice, 0);
  const card = "rounded-3xl bg-white p-5 shadow-card sm:p-6";

  return (
    <div className="mx-auto max-w-7xl space-y-6 px-4 pt-8 sm:px-6">
      <section className={card}>
        <div className="mb-7 flex flex-wrap items-start justify-between gap-3">
          <div>
            <h1 className="text-3xl font-extrabold tracking-tight sm:text-4xl">Your food is on the way</h1>
            <p className="mt-1 text-ink-soft">Order #{order.id} from {order.restaurant.name}</p>
          </div>
          <DemoBadge>Sample order</DemoBadge>
        </div>
        <OrderTimeline order={order} />
      </section>

      <div className="grid gap-6 lg:grid-cols-[1fr_22rem]">
        <LiveTracking order={order} />
        <div className="space-y-6">
          <section className={card}>
            <h2 className="text-xl font-bold">Your rider</h2>
            <div className="mt-4 flex items-center gap-4">
              <RiderAvatar className="size-18 shrink-0" />
              <div>
                <p className="text-lg font-bold">{order.rider.name}</p>
                <p className="flex items-center gap-1.5 text-sm text-ink-soft"><Star className="size-4 fill-amber-400 text-amber-400" aria-hidden="true" />{order.rider.rating} ({order.rider.deliveries.toLocaleString("en-PK")} deliveries)</p>
                <p className="text-sm text-ink-soft">{order.rider.vehicle}, {order.rider.plate}</p>
              </div>
            </div>
            <ComingSoonButton variant="outline" className="mt-5 w-full" feature="Calling your rider" module={10}><Phone /> Call rider</ComingSoonButton>
          </section>
          <section className={card}>
            <h2 className="text-xl font-bold">Order details</h2>
            <p className="mt-3 flex gap-2 text-sm text-ink-soft"><MapPin className="size-5 shrink-0 text-brand-600" aria-hidden="true" />{order.customer.address}</p>
            <ul className="mt-4 space-y-2 border-t border-line pt-4 text-sm">
              {order.lines.map((line) => <li key={line.name} className="flex justify-between"><span>{line.quantity} × {line.name}</span><span>{formatMoney(line.quantity * line.unitPrice)}</span></li>)}
              <li className="flex justify-between text-ink-soft"><span>Delivery fee</span><span>{formatMoney(order.deliveryFee)}</span></li>
              <li className="flex justify-between pt-2 text-lg font-bold"><span>Total</span><span>{formatMoney(subtotal + order.deliveryFee)}</span></li>
            </ul>
            <p className="mt-2 text-sm text-ink-soft">{order.paymentLabel}</p>
          </section>
        </div>
      </div>
    </div>
  );
}
