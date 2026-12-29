import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { AssignRider } from "@/components/admin/assign-rider";
import { DataTable } from "@/components/dashboard/data-table";
import { PageTitle, panelCard } from "@/components/dashboard/dashboard-shell";
import { ReasonButton } from "@/components/ui/action-button";
import { AutoRefresh } from "@/components/ui/auto-refresh";
import { StatusBadge } from "@/components/ui/badge";
import { ButtonLink } from "@/components/ui/button";
import { formatDateTime, orderCode } from "@/lib/format";
import { formatMoney } from "@/lib/money";
import { isFinished } from "@/lib/order-state";
import { orderHolder } from "@/lib/order-status";
import { stopOrder } from "@/server/actions";
import { getRestaurantName, listFreeRiders, listOrders } from "@/server/services/admin";
import { requirePageRole } from "@/server/session";

export const metadata: Metadata = { title: "Orders and dispatch" };

export default async function AdminOrdersPage({ searchParams }: PageProps<"/admin/orders">) {
  const user = await requirePageRole("/admin/orders", "ADMIN");
  const { view, restaurant } = await searchParams;
  const all = view === "all";
  const only = typeof restaurant === "string" ? restaurant : undefined;
  const [orders, riders, name] = await Promise.all([listOrders(user, all ? "all" : "active", only), listFreeRiders(user), only ? getRestaurantName(user, only) : null]);
  if (only && !name) notFound();
  const link = (next: "active" | "all") => `/admin/orders?view=${next}${only ? `&restaurant=${only}` : ""}`;
  return (
    <>
      <AutoRefresh seconds={10} />
      <PageTitle title={name ? `Orders of ${name}` : "Orders and dispatch"} text={all ? "Latest 100 orders" : "The restaurant accepts each order. Here you watch, choose a rider if needed, or stop an order."}>
        <div className="flex gap-2"><ButtonLink size="sm" variant={all ? "outline" : "primary"} href={link("active")}>Active</ButtonLink><ButtonLink size="sm" variant={all ? "primary" : "outline"} href={link("all")}>All</ButtonLink>{name && <ButtonLink size="sm" variant="outline" href="/admin/orders">Every restaurant</ButtonLink>}</div>
      </PageTitle>
      <section className={panelCard}>
        <DataTable
          label="Orders"
          empty="No active orders right now."
          columns={[{ name: "Order" }, { name: "Restaurant" }, { name: "Status" }, { name: "Rider" }, { name: "Total", right: true }, { name: "Action" }]}
          rows={orders.map((o) => {
            const open = o.assignments.find((a) => ["OFFERED", "ACCEPTED", "COMPLETED"].includes(a.status));
            return {
              key: o.id,
              cells: [
                <div key="o"><Link href={`/orders/${o.id}`} className="font-medium hover:underline">#{orderCode(o.number)}</Link><p className="text-xs text-ink-soft">{formatDateTime(o.createdAt)}</p><p className="text-xs text-ink-soft">{o.customerName}</p></div>,
                <div key="r">{o.restaurant.name}<p className="text-xs text-ink-soft">{o.restaurant.city}</p></div>,
                <div key="s"><StatusBadge status={o.status} /><p className="mt-1 text-xs text-ink-soft">{orderHolder[o.status]}</p></div>,
                <div key="d" className="space-y-2">
                  <p>{open ? `${open.rider.user.name}${open.status === "OFFERED" ? " (asked)" : ""}` : o.status === "READY_FOR_PICKUP" ? "Waiting for a rider" : "None"}</p>
                  {o.assignments.length > 1 && <details className="text-xs text-ink-soft"><summary className="cursor-pointer">History</summary>{o.assignments.map((a) => <p key={a.id}>{a.rider.user.name}: {a.status.toLowerCase()}</p>)}</details>}
                  {o.status === "READY_FOR_PICKUP" && <AssignRider orderId={o.id} riders={riders.filter((r) => r.id !== open?.rider.id || open.status !== "ACCEPTED")} />}
                </div>,
                formatMoney(o.total),
                isFinished(o.status) ? <span key="a" className="text-ink-soft">Closed</span> : (
                  <ReasonButton key="a" size="sm" variant="danger" title={`Stop order #${orderCode(o.number)}?`} submit="Stop order" action={stopOrder.bind(null, o.id)}>{o.status === "PICKED_UP" || o.status === "OUT_FOR_DELIVERY" ? "Mark failed" : "Cancel"}</ReasonButton>
                ),
              ],
            };
          })}
        />
      </section>
    </>
  );
}
