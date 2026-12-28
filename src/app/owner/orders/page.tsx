import type { Metadata } from "next";
import { DataTable } from "@/components/dashboard/data-table";
import { PageTitle, panelCard } from "@/components/dashboard/dashboard-shell";
import { StatusBadge } from "@/components/ui/badge";
import { formatDateTime, orderCode } from "@/lib/format";
import { formatMoney } from "@/lib/money";
import { getOwnerOrders } from "@/server/services/restaurants";
import { requirePageRole } from "@/server/session";

export const metadata: Metadata = { title: "Order history" };

export default async function OwnerOrdersPage() {
  const orders = await getOwnerOrders(await requirePageRole("/owner/orders", "RESTAURANT_OWNER"));
  return (
    <>
      <PageTitle title="Orders" text="Your latest 100 orders" />
      <section className={panelCard}>
        <DataTable
          label="Orders"
          empty="No orders yet."
          columns={[{ name: "Order" }, { name: "Time" }, { name: "Customer" }, { name: "Items" }, { name: "Rider" }, { name: "Food total", right: true }, { name: "Commission", right: true }, { name: "Status" }]}
          rows={orders.map((o) => ({
            key: o.id,
            cells: [
              <strong key="n">#{orderCode(o.number)}</strong>, formatDateTime(o.createdAt), o.customerName, o.items.map((i) => `${i.quantity} × ${i.name}`).join(", "),
              o.assignments[0]?.rider.user.name ?? "None", formatMoney(o.subtotal), formatMoney(o.commission), <StatusBadge key="s" status={o.status} />,
            ],
          }))}
        />
      </section>
    </>
  );
}
