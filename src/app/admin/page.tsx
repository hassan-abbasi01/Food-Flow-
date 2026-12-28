import { Banknote, Bike, ChartNoAxesColumn, ClipboardList, LayoutDashboard, Settings, Store, Users, Wallet } from "lucide-react";
import type { Metadata } from "next";
import { ApprovalList } from "@/components/dashboard/approval-list";
import { AreaChart } from "@/components/dashboard/area-chart";
import { DashboardShell } from "@/components/dashboard/dashboard-shell";
import { StatTile } from "@/components/dashboard/stat-tile";
import { StatusBadge } from "@/components/ui/badge";
import { formatMoney } from "@/lib/money";
import { getAdminDashboard } from "@/server/data/dashboards";

export const metadata: Metadata = { title: "Super admin" };

const sections = [
  { label: "Dashboard", icon: LayoutDashboard, href: "/admin" },
  { label: "Restaurants", icon: Store, module: 12 },
  { label: "Users", icon: Users, module: 12 },
  { label: "Riders", icon: Bike, module: 12 },
  { label: "Orders", icon: ClipboardList, module: 12 },
  { label: "Payments", icon: Wallet, module: 12 },
  { label: "Reports", icon: ChartNoAxesColumn, module: 12 },
  { label: "Settings", icon: Settings, module: 12 },
];

export default async function AdminPage() {
  const { totals, orders, recentOrders, applications } = await getAdminDashboard();
  const weekOrders = orders.reduce((sum, day) => sum + day.value, 0);
  const number = (value: number) => value.toLocaleString("en-PK");
  const card = "min-w-0 rounded-2xl bg-white p-5 shadow-card sm:p-6";

  return (
    <DashboardShell panel="Super admin" title="Platform overview" subtitle="All restaurants, riders and orders" sections={sections}>
      <div className="space-y-6">
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <StatTile label="Restaurants" value={number(totals.restaurants)} icon={<Store />} />
          <StatTile label="Users" value={number(totals.users)} icon={<Users />} />
          <StatTile label="Riders online" value={number(totals.ridersOnline)} icon={<Bike />} />
          <StatTile label="Cash to collect" value={formatMoney(totals.codToCollect)} note="From active cash orders" icon={<Banknote />} />
        </div>
        <div className="grid gap-6 xl:grid-cols-[2fr_1fr]">
          <section className={card}>
            <h2 className="text-xl font-bold">Orders per day, this week</h2>
            <p className="mb-6 text-sm text-ink-soft">{number(weekOrders)} in total</p>
            <AreaChart title="Orders per day" points={orders} />
          </section>
          <section className={card}>
            <h2 className="mb-5 text-xl font-bold">Waiting for approval</h2>
            <ApprovalList initial={applications} />
          </section>
        </div>
        <section className={card}>
          <h2 className="mb-4 text-xl font-bold">Recent orders</h2>
          <div className="overflow-x-auto" tabIndex={0} role="region" aria-label="Recent orders table">
            <table className="w-full min-w-[42rem] text-sm">
              <thead className="text-left text-ink-soft">
                <tr className="border-b border-line [&_th]:py-3 [&_th]:pr-4 [&_th]:font-medium"><th>Order</th><th>Restaurant</th><th>Customer</th><th>Rider</th><th className="text-right">Total</th><th className="pl-6">Status</th></tr>
              </thead>
              <tbody>
                {recentOrders.map((order) => (
                  <tr key={order.id} className="border-b border-line last:border-0 [&_td]:py-3.5 [&_td]:pr-4">
                    <td className="font-bold">#{order.id}</td><td>{order.restaurant}</td><td>{order.customer}</td>
                    <td className={order.rider ? "" : "text-ink-soft"}>{order.rider ?? "Not assigned"}</td>
                    <td className="text-right tabular-nums">{formatMoney(order.total)}</td><td className="pl-6"><StatusBadge status={order.status} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </div>
    </DashboardShell>
  );
}
