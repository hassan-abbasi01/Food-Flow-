import { Banknote, Bike, ClipboardList, Percent } from "lucide-react";
import type { Metadata } from "next";
import { AreaChart } from "@/components/dashboard/area-chart";
import { BarList } from "@/components/dashboard/bar-list";
import { DataTable } from "@/components/dashboard/data-table";
import { PageTitle, panelCard } from "@/components/dashboard/dashboard-shell";
import { StatTile } from "@/components/dashboard/stat-tile";
import { formatDateTime } from "@/lib/format";
import { formatMoney } from "@/lib/money";
import { statusLabel } from "@/lib/order-status";
import { getReports } from "@/server/services/admin";
import { requirePageRole } from "@/server/session";

export const metadata: Metadata = { title: "Reports" };

export default async function AdminReportsPage() {
  const { days, totals, byRestaurant, byStatus, audit } = await getReports(await requirePageRole("/admin/reports", "ADMIN"));
  const sum = totals._sum;
  const income = (sum.commission ?? 0) + (sum.deliveryFee ?? 0) - (sum.riderPayout ?? 0);
  return (
    <>
      <PageTitle title="Reports" text="All delivered orders" />
      <div className="space-y-6">
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <StatTile label="Food sales" value={formatMoney(sum.subtotal ?? 0)} icon={<Banknote />} />
          <StatTile label="Commission earned" value={formatMoney(sum.commission ?? 0)} icon={<Percent />} />
          <StatTile label="Rider payouts" value={formatMoney(sum.riderPayout ?? 0)} note={`${formatMoney(sum.deliveryFee ?? 0)} collected in delivery fees`} icon={<Bike />} />
          <StatTile label="Platform keeps" value={formatMoney(income)} note={`From ${totals._count} orders`} icon={<ClipboardList />} />
        </div>
        <div className="grid gap-6 xl:grid-cols-[2fr_1fr]">
          <section className={panelCard}><h2 className="mb-6 text-xl font-medium">Food sales per day, last 7 days</h2><AreaChart title="Food sales per day in rupees" points={days.map((d) => ({ label: d.label, value: d.sales }))} money /></section>
          <section className={panelCard}><h2 className="mb-5 text-xl font-medium">Orders by status</h2><BarList items={byStatus.map((s) => ({ label: statusLabel[s.status], value: s._count }))} /></section>
        </div>
        <section className={panelCard}>
          <h2 className="mb-2 text-xl font-medium">Sales by restaurant</h2>
          <DataTable label="Sales by restaurant" empty="No delivered orders yet." columns={[{ name: "Restaurant" }, { name: "Orders", right: true }, { name: "Food sales", right: true }, { name: "Commission", right: true }]} rows={byRestaurant.map((r) => ({ key: r.restaurantId, cells: [r.name, r._count, formatMoney(r._sum.subtotal ?? 0), formatMoney(r._sum.commission ?? 0)] }))} />
        </section>
        <section className={panelCard}>
          <h2 className="mb-2 text-xl font-medium">Admin activity</h2>
          <DataTable label="Admin activity" empty="No admin changes yet." columns={[{ name: "Time" }, { name: "Admin" }, { name: "Action" }, { name: "Details" }]} rows={audit.map((a) => ({ key: a.id, cells: [formatDateTime(a.createdAt), a.admin.name, a.action, a.target] }))} />
        </section>
      </div>
    </>
  );
}
