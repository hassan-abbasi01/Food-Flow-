import { Banknote, Bike, CalendarDays } from "lucide-react";
import type { Metadata } from "next";
import { StatTile } from "@/components/dashboard/stat-tile";
import { StatusBadge } from "@/components/ui/badge";
import { formatDateTime, orderCode } from "@/lib/format";
import { pakistanMinutes } from "@/lib/hours";
import { formatMoney } from "@/lib/money";
import { getRiderHistory } from "@/server/services/riders";
import { requirePageRole } from "@/server/session";

export const metadata: Metadata = { title: "Earnings" };

export default async function RiderHistoryPage() {
  const trips = await getRiderHistory(await requirePageRole("/rider/history", "RIDER"));
  const now = new Date();
  const midnight = now.getTime() - pakistanMinutes(now) * 60_000 - now.getUTCSeconds() * 1000;
  const since = (time: number) => trips.filter((t) => t.status === "COMPLETED" && t.finishedAt && t.finishedAt.getTime() >= time);
  const sum = (list: typeof trips) => list.reduce((total, t) => total + t.earnings, 0);
  const [today, week] = [since(midnight), since(midnight - 6 * 86_400_000)];

  return (
    <>
      <h1 className="mb-4 text-2xl font-medium">Earnings</h1>
      <div className="grid gap-4 sm:grid-cols-3">
        <StatTile label="Earned today" value={formatMoney(sum(today))} icon={<Banknote />} />
        <StatTile label="Deliveries today" value={String(today.length)} icon={<Bike />} />
        <StatTile label="Last 7 days" value={formatMoney(sum(week))} note={`${week.length} deliveries`} icon={<CalendarDays />} />
      </div>
      <section className="mt-6 rounded-md bg-white p-5 border border-line sm:p-8">
        <h2 className="text-xl font-medium">History</h2>
        {trips.length === 0 && <p className="py-8 text-center text-ink-soft">Your finished deliveries will show here.</p>}
        <ul className="mt-2 divide-y divide-line">
          {trips.map((trip) => (
            <li key={trip.id} className="flex items-center justify-between gap-4 py-3.5">
              <div><p className="font-medium">{trip.order.restaurant.name} to {trip.order.area}</p><p className="text-sm text-ink-soft">#{orderCode(trip.order.number)}, {formatDateTime(trip.finishedAt ?? trip.respondedAt!)}</p></div>
              {trip.status === "COMPLETED" ? <p className="font-medium whitespace-nowrap">{formatMoney(trip.earnings)}</p> : trip.order.status === "DELIVERY_FAILED" ? <StatusBadge status="DELIVERY_FAILED" /> : <span className="text-sm text-ink-soft">Moved or cancelled</span>}
            </li>
          ))}
        </ul>
      </section>
    </>
  );
}
