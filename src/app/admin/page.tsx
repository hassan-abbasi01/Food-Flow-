import { Banknote, Bike, Store, Users } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { DecisionButtons } from "@/components/admin/decision-buttons";
import { AreaChart } from "@/components/dashboard/area-chart";
import { PageTitle, panelCard } from "@/components/dashboard/dashboard-shell";
import { StatTile } from "@/components/dashboard/stat-tile";
import { AutoRefresh } from "@/components/ui/auto-refresh";
import { formatMoney } from "@/lib/money";
import { getOverview } from "@/server/services/admin";
import { requirePageRole } from "@/server/session";

export const metadata: Metadata = { title: "Super admin" };

export default async function AdminPage() {
  const data = await getOverview(await requirePageRole("/admin", "ADMIN"));
  const number = (value: number) => value.toLocaleString("en-PK");
  const applications = [
    ...data.pendingRestaurants.map((r) => ({ kind: "restaurant" as const, id: r.id, name: r.name, detail: `Restaurant, ${r.area}` })),
    ...data.pendingRiders.map((r) => ({ kind: "rider" as const, id: r.id, name: r.user.name, detail: `Rider, ${r.city}, ${r.vehicle}` })),
  ];
  return (
    <>
      <AutoRefresh seconds={15} />
      <PageTitle title="Platform overview" text="All restaurants, riders and orders" />
      <div className="space-y-6">
        {data.waitingForRider > 0 && <Link href="/admin/orders" className="block rounded-2xl bg-warn-soft px-5 py-4 font-semibold text-warn hover:underline">{data.waitingForRider} {data.waitingForRider === 1 ? "order is" : "orders are"} ready but no rider is available. Assign one.</Link>}
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <StatTile label="Restaurants" value={number(data.restaurants)} icon={<Store />} />
          <StatTile label="Users" value={number(data.users)} icon={<Users />} />
          <StatTile label="Riders online" value={number(data.ridersOnline)} icon={<Bike />} />
          <StatTile label="Cash to collect" value={formatMoney(data.cashToCollect)} note="From active cash orders" icon={<Banknote />} />
        </div>
        <div className="grid gap-6 xl:grid-cols-[2fr_1fr]">
          <section className={panelCard}><h2 className="mb-6 text-xl font-bold">Delivered orders, last 7 days</h2><AreaChart title="Delivered orders per day" points={data.days.map((d) => ({ label: d.label, value: d.orders }))} /></section>
          <section className={panelCard}>
            <h2 className="mb-3 text-xl font-bold">Waiting for approval</h2>
            {applications.length === 0 && <p className="py-6 text-ink-soft">All applications are reviewed.</p>}
            <ul className="divide-y divide-line">{applications.map((a) => <li key={a.id} className="flex flex-wrap items-center justify-between gap-3 py-4"><div><p className="font-bold">{a.name}</p><p className="text-sm text-ink-soft">{a.detail}</p></div><DecisionButtons kind={a.kind} id={a.id} name={a.name} status="PENDING" /></li>)}</ul>
          </section>
        </div>
      </div>
    </>
  );
}
