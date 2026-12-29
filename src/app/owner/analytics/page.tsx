import { Banknote, ClipboardList, Star, Wallet } from "lucide-react";
import type { Metadata } from "next";
import { AreaChart } from "@/components/dashboard/area-chart";
import { BarList } from "@/components/dashboard/bar-list";
import { PageTitle, panelCard } from "@/components/dashboard/dashboard-shell";
import { StatTile } from "@/components/dashboard/stat-tile";
import { formatMoney } from "@/lib/money";
import { getOwnerAnalytics } from "@/server/services/restaurants";
import { requirePageRole } from "@/server/session";

export const metadata: Metadata = { title: "Analytics" };

export default async function OwnerAnalyticsPage() {
  const data = await getOwnerAnalytics(await requirePageRole("/owner/analytics", "RESTAURANT_OWNER"));
  const { ratingCount, ratingSum } = data.restaurant;
  return (
    <>
      <PageTitle title="Analytics" text="Delivered orders in the last 7 days" />
      <div className="space-y-6">
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <StatTile label="Food sales" value={formatMoney(data.revenue)} icon={<Banknote />} />
          <StatTile label="You receive" value={formatMoney(data.revenue - data.commission)} note={`After ${formatMoney(data.commission)} commission`} icon={<Wallet />} />
          <StatTile label="Orders" value={String(data.orders)} note={data.orders ? `${formatMoney(Math.round(data.revenue / data.orders))} on average` : undefined} icon={<ClipboardList />} />
          <StatTile label="Rating" value={ratingCount ? `${(ratingSum / ratingCount).toFixed(1)} of 5` : "None yet"} note={`${ratingCount} reviews`} icon={<Star />} />
        </div>
        <div className="grid gap-6 xl:grid-cols-[2fr_1fr]">
          <section className={panelCard}><h2 className="mb-6 text-xl font-medium">Food sales per day</h2><AreaChart title="Food sales per day in rupees" points={data.sales.map((d) => ({ label: d.label, value: d.sales }))} money /></section>
          <section className={panelCard}><h2 className="mb-5 text-xl font-medium">Top items by quantity</h2>{data.topItems.length ? <BarList items={data.topItems} /> : <p className="text-ink-soft">No sales in this period.</p>}</section>
        </div>
        <section className={panelCard}>
          <h2 className="mb-3 text-xl font-medium">Latest reviews</h2>
          {data.reviews.length === 0 && <p className="text-ink-soft">No reviews yet.</p>}
          <ul className="divide-y divide-line">{data.reviews.map((r) => <li key={r.id} className="py-3"><p className="font-medium">{r.customer.name}, {r.foodRating} of 5</p>{r.comment && <p className="text-ink-soft">{r.comment}</p>}</li>)}</ul>
        </section>
      </div>
    </>
  );
}
