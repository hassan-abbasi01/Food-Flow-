import { Banknote, ChartNoAxesColumn, ClipboardList, LayoutDashboard, Settings, Star, Timer, UtensilsCrossed } from "lucide-react";
import type { Metadata } from "next";
import { AreaChart } from "@/components/dashboard/area-chart";
import { DashboardShell } from "@/components/dashboard/dashboard-shell";
import { KitchenBoard } from "@/components/dashboard/kitchen-board";
import { StatTile } from "@/components/dashboard/stat-tile";
import { formatMoney } from "@/lib/money";
import { getOwnerDashboard } from "@/server/data/dashboards";

export const metadata: Metadata = { title: "Restaurant dashboard" };

const sections = [
  { label: "Dashboard", icon: LayoutDashboard, href: "/owner" },
  { label: "Menu", icon: UtensilsCrossed, module: 7 },
  { label: "Orders", icon: ClipboardList, module: 7 },
  { label: "Analytics", icon: ChartNoAxesColumn, module: 7 },
  { label: "Settings", icon: Settings, module: 7 },
];

export default async function OwnerPage() {
  const data = await getOwnerDashboard();
  const sales = data.sales.reduce((sum, day) => sum + day.value, 0);
  const most = Math.max(...data.topItems.map((item) => item.value));
  const card = "rounded-2xl bg-white p-5 shadow-card sm:p-6";

  return (
    <DashboardShell panel="Restaurant owner" title={data.restaurantName} subtitle="Open for orders until 1:00 AM" sections={sections}>
      <div className="space-y-6">
        <section>
          <h2 className="mb-3 text-xl font-bold">Kitchen board</h2>
          <KitchenBoard initial={data.kitchen} />
        </section>
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <StatTile label="Sales this week" value={formatMoney(sales)} icon={<Banknote />} />
          <StatTile label="Orders this week" value={String(data.ordersThisWeek)} note={`${formatMoney(Math.round(sales / data.ordersThisWeek))} on average`} icon={<ClipboardList />} />
          <StatTile label="Average prep time" value={`${data.averagePrepMinutes} min`} icon={<Timer />} />
          <StatTile label="Customer rating" value={`${data.rating} of 5`} icon={<Star />} />
        </div>
        <div className="grid gap-6 xl:grid-cols-[2fr_1fr]">
          <section className={card}>
            <h2 className="mb-6 text-xl font-bold">Daily sales, this week</h2>
            <AreaChart title="Daily sales in rupees" points={data.sales} money />
          </section>
          <section className={card}>
            <h2 className="mb-5 text-xl font-bold">Top items, by quantity sold</h2>
            <ul className="space-y-4">
              {data.topItems.map((item) => (
                <li key={item.label}>
                  <div className="flex justify-between text-sm"><span className="font-medium">{item.label}</span><span className="font-bold tabular-nums">{item.value}</span></div>
                  <div className="mt-1.5 h-2.5 rounded-r-sm bg-brand-600" style={{ width: `${(item.value / most) * 100}%` }} />
                </li>
              ))}
            </ul>
          </section>
        </div>
      </div>
    </DashboardShell>
  );
}
