import type { Metadata } from "next";
import { ApprovalBadge, DecisionButtons } from "@/components/admin/decision-buttons";
import { DataTable } from "@/components/dashboard/data-table";
import { PageTitle, panelCard } from "@/components/dashboard/dashboard-shell";
import { listRestaurantsForAdmin } from "@/server/services/admin";
import { requirePageRole } from "@/server/session";

export const metadata: Metadata = { title: "Restaurants" };

export default async function AdminRestaurantsPage() {
  const restaurants = await listRestaurantsForAdmin(await requirePageRole("/admin/restaurants", "ADMIN"));
  return (
    <>
      <PageTitle title="Restaurants" text="Approve new restaurants, or suspend one to hide it from customers" />
      <section className={panelCard}>
        <DataTable
          label="Restaurants" empty="No restaurants yet."
          columns={[{ name: "Restaurant" }, { name: "Owner" }, { name: "Orders", right: true }, { name: "Rating" }, { name: "Status" }, { name: "Action" }]}
          rows={restaurants.map((r) => ({ key: r.id, cells: [
            <div key="n"><strong>{r.name}</strong><p className="text-xs text-ink-soft">{r.address}</p><p className="text-xs text-ink-soft">{r.phone}</p></div>,
            <div key="o">{r.staff[0]?.user.name}<p className="text-xs text-ink-soft">{r.staff[0]?.user.email}</p></div>,
            r._count.orders, r.ratingCount ? (r.ratingSum / r.ratingCount).toFixed(1) : "None", <ApprovalBadge key="s" status={r.status} />, <DecisionButtons key="d" kind="restaurant" id={r.id} name={r.name} status={r.status} />,
          ] }))}
        />
      </section>
    </>
  );
}
