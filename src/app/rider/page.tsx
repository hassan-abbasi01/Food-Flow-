import type { Metadata } from "next";
import { Logo } from "@/components/brand/logo";
import { RiderAvatar } from "@/components/brand/rider-avatar";
import { RiderConsole } from "@/components/rider/rider-console";
import { DemoBadge } from "@/components/ui/badge";
import { formatMoney } from "@/lib/money";
import { getRiderDashboard } from "@/server/data/dashboards";
import { getActiveDelivery } from "@/server/data/orders";

export const metadata: Metadata = { title: "Rider" };

export default async function RiderPage() {
  const [{ today, recent }, order] = await Promise.all([getRiderDashboard(), getActiveDelivery()]);
  const stats = [["Earned today", formatMoney(today.earnings)], ["Deliveries", String(today.deliveries)], ["Time online", today.onlineHours]];

  return (
    <div className="min-h-dvh pb-10">
      <header className="bg-char text-white">
        <div className="mx-auto max-w-6xl px-4 pt-4 pb-7 sm:px-6">
          <div className="flex items-center justify-between"><Logo inverted /><DemoBadge>Sample data</DemoBadge></div>
          <div className="mt-6 flex flex-wrap items-center justify-between gap-6">
            <div className="flex items-center gap-4">
              <RiderAvatar className="size-14 shrink-0" />
              <div><h1 className="text-2xl font-bold">{order.rider.name}</h1><p className="text-sm text-white/70">{order.rider.vehicle}, {order.rider.plate}</p></div>
            </div>
            <dl className="flex w-full justify-between gap-6 sm:w-auto sm:gap-10">
              {stats.map(([label, value]) => <div key={label} className="flex flex-col-reverse"><dt className="text-xs text-white/70">{label}</dt><dd className="text-xl font-bold">{value}</dd></div>)}
            </dl>
          </div>
        </div>
      </header>
      <main className="mx-auto max-w-6xl px-4 pt-5 sm:px-6">
        <RiderConsole order={order} />
        <section className="mt-6 rounded-3xl bg-white p-5 shadow-card sm:p-6">
          <h2 className="text-xl font-bold">Finished today</h2>
          <ul className="mt-3 divide-y divide-line">
            {recent.map((trip) => (
              <li key={trip.id} className="flex items-center justify-between gap-4 py-3.5">
                <div><p className="font-semibold">{trip.from} to {trip.to}</p><p className="text-sm text-ink-soft">#{trip.id}, {trip.at}</p></div>
                <p className="font-bold whitespace-nowrap">{formatMoney(trip.earned)}</p>
              </li>
            ))}
          </ul>
        </section>
      </main>
    </div>
  );
}
