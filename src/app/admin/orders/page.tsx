import type { Metadata } from "next";
import Link from "next/link";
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
import { stopOrder } from "@/server/actions";
import { listFreeRiders, listOrders } from "@/server/services/admin";
import { requirePageRole } from "@/server/session";

export const metadata: Metadata = { title: "Orders and dispatch" };

export default async function AdminOrdersPage({ searchParams }: PageProps<"/admin/orders">) {
  const user = await requirePageRole("/admin/orders", "ADMIN");
  const all = (await searchParams).view === "all";
  const [orders, riders] = await Promise.all([listOrders(user, all ? "all" : "active"), listFreeRiders(user)]);
  return (
    <>
      <AutoRefresh seconds={10} />
      <PageTitle title="Orders and dispatch" text={all ? "Latest 100 orders" : "Orders in progress"}>
        <div className="flex gap-2"><ButtonLink size="sm" variant={all ? "outline" : "dark"} href="/admin/orders">Active</ButtonLink><ButtonLink size="sm" variant={all ? "dark" : "outline"} href="/admin/orders?view=all">All</ButtonLink></div>
      </PageTitle>
      <section className={panelCard}>
        <DataTable
          label="Orders"
          empty="No active orders right now."
          columns={[{ name: "Order" }, { name: "Restaurant" }, { name: "Status" }, { name: "Dispatch" }, { name: "Total", right: true }, { name: "Action" }]}
          rows={orders.map((o) => {
            const open = o.assignments.find((a) => ["OFFERED", "ACCEPTED", "COMPLETED"].includes(a.status));
            return {
              key: o.id,
              cells: [
                <div key="o"><Link href={`/orders/${o.id}`} className="font-bold hover:underline">#{orderCode(o.number)}</Link><p className="text-xs text-ink-soft">{formatDateTime(o.createdAt)}</p><p className="text-xs text-ink-soft">{o.customerName}</p></div>,
                o.restaurant.name,
                <StatusBadge key="s" status={o.status} />,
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
