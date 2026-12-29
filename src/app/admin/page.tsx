import { Banknote, Bike, Store, Users } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { DecisionButtons } from "@/components/admin/decision-buttons";
import { AreaChart } from "@/components/dashboard/area-chart";
import { DataTable } from "@/components/dashboard/data-table";
import { PageTitle, panelCard } from "@/components/dashboard/dashboard-shell";
import { StatTile } from "@/components/dashboard/stat-tile";
import { AutoRefresh } from "@/components/ui/auto-refresh";
import { ButtonLink } from "@/components/ui/button";
import { formatMoney } from "@/lib/money";
import { getOverview, getRestaurantActivity } from "@/server/services/admin";
import { requirePageRole } from "@/server/session";

export const metadata: Metadata = { title: "Super admin" };

const periods = [{ key: "today", label: "Today" }, { key: "week", label: "7 days" }, { key: "all", label: "All time" }] as const;

export default async function AdminPage({ searchParams }: PageProps<"/admin">) {
  const user = await requirePageRole("/admin", "ADMIN");
  const asked = (await searchParams).period;
  const period = periods.find((p) => p.key === asked)?.key ?? "today";
  const [data, activity] = await Promise.all([getOverview(user), getRestaurantActivity(user, period)]);
  const number = (value: number) => value.toLocaleString("en-PK");
  const applications = [
    ...data.pendingRestaurants.map((r) => ({ kind: "restaurant" as const, id: r.id, name: r.name, detail: `Restaurant, ${r.area}, ${r.city}` })),
    ...data.pendingRiders.map((r) => ({ kind: "rider" as const, id: r.id, name: r.user.name, detail: `Rider, ${r.city}, ${r.vehicle}` })),
  ];
  const live = [
    { label: "With the restaurant", value: data.live.restaurant, note: "Waiting to be accepted" },
    { label: "In the kitchen", value: data.live.kitchen, note: "Accepted or cooking" },
    { label: "Ready for a rider", value: data.live.pickup, note: "Offered to the nearest rider" },
    { label: "On the road", value: data.live.road, note: "A rider has the food" },
  ];
  return (
    <>
      <AutoRefresh seconds={15} />
      <PageTitle title="Platform overview" text="All restaurants, riders and orders" />
      <div className="space-y-6">
        {data.waitingForRider > 0 && <Link href="/admin/orders" className="block rounded-md border border-accent-yellow bg-white px-5 py-4 font-medium text-ink hover:underline">{data.waitingForRider} {data.waitingForRider === 1 ? "order is" : "orders are"} ready but no rider is available. Assign one.</Link>}
        <section className={panelCard} aria-label="Live orders">
          <div className="mb-5 flex flex-wrap items-center justify-between gap-2"><h2 className="text-xl font-medium">Live orders</h2><Link href="/admin/orders" className="py-1 text-sm font-medium underline underline-offset-4">See each order</Link></div>
          <ol className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {live.map((step, i) => <li key={step.label} className="rounded-sm border border-line p-4"><p className="text-sm font-medium">{i + 1}. {step.label}</p><p className="mt-1 text-3xl font-medium">{number(step.value)}</p><p className="text-xs text-ink-soft">{step.note}</p></li>)}
          </ol>
        </section>
        <section className={panelCard} aria-labelledby="activity">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
            <div><h2 id="activity" className="text-xl font-medium">What each restaurant is doing</h2><p className="text-sm text-ink-soft">Orders placed {period === "today" ? "today" : period === "week" ? "in the last 7 days" : "since the start"}. Open a restaurant to see its orders.</p></div>
            <div className="flex gap-2">{periods.map((p) => <ButtonLink key={p.key} size="sm" scroll={false} variant={p.key === period ? "primary" : "outline"} aria-current={p.key === period ? "true" : undefined} href={`/admin?period=${p.key}`}>{p.label}</ButtonLink>)}</div>
          </div>
          <DataTable
            label="What each restaurant is doing" empty="No approved restaurants yet."
            columns={[{ name: "Restaurant" }, { name: "Received", right: true }, { name: "Not answered", right: true }, { name: "Accepted", right: true }, { name: "Rejected", right: true }, { name: "In kitchen", right: true }, { name: "Delivered", right: true }, { name: "Food sales", right: true }]}
            rows={activity.map((r) => ({ key: r.id, cells: [
              <div key="n"><Link href={`/admin/orders?view=all&restaurant=${r.id}`} className="font-medium underline underline-offset-4">{r.name}</Link><p className="text-xs text-ink-soft">{r.city}</p></div>,
              <div key="r">{number(r.received)}{r.cancelled > 0 && <p className="text-xs text-ink-soft">{number(r.cancelled)} cancelled early</p>}</div>,
              r.waiting > 0 ? <strong key="w">{number(r.waiting)}</strong> : 0,
              number(r.accepted), number(r.rejected), number(r.kitchen), number(r.delivered), formatMoney(r.sales),
            ] }))}
          />
        </section>
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <StatTile label="Restaurants" value={number(data.restaurants)} icon={<Store />} />
          <StatTile label="Users" value={number(data.users)} icon={<Users />} />
          <StatTile label="Riders online" value={number(data.ridersOnline)} icon={<Bike />} />
          <StatTile label="Cash to collect" value={formatMoney(data.cashToCollect)} note="From active cash orders" icon={<Banknote />} />
        </div>
        <div className="grid gap-6 xl:grid-cols-[2fr_1fr]">
          <section className={panelCard}><h2 className="mb-6 text-xl font-medium">Delivered orders, last 7 days</h2><AreaChart title="Delivered orders per day" points={data.days.map((d) => ({ label: d.label, value: d.orders }))} /></section>
          <section className={panelCard}>
            <h2 className="mb-3 text-xl font-medium">Waiting for approval</h2>
            {applications.length === 0 && <p className="py-6 text-ink-soft">All applications are reviewed.</p>}
            <ul className="divide-y divide-line">{applications.map((a) => <li key={a.id} className="flex flex-wrap items-center justify-between gap-3 py-4"><div><p className="font-medium">{a.name}</p><p className="text-sm text-ink-soft">{a.detail}</p></div><DecisionButtons kind={a.kind} id={a.id} name={a.name} status="PENDING" /></li>)}</ul>
          </section>
        </div>
      </div>
    </>
  );
}
