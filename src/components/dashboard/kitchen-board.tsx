import { Bike, Clock } from "lucide-react";
import { ActionButton, ReasonButton } from "@/components/ui/action-button";
import { minutesAgo, orderCode } from "@/lib/format";
import { formatMoney } from "@/lib/money";
import type { OrderStatus } from "@/lib/types";
import { advanceOrder, rejectOrder } from "@/server/actions";
import type { getKitchen } from "@/server/services/restaurants";

type KitchenOrder = Awaited<ReturnType<typeof getKitchen>>["orders"][number];

const columns: { title: string; statuses: OrderStatus[]; empty: string }[] = [
  { title: "New orders", statuses: ["PENDING"], empty: "New orders will show here." },
  { title: "In the kitchen", statuses: ["ACCEPTED", "PREPARING"], empty: "Accept an order to start cooking." },
  { title: "Ready for pickup", statuses: ["READY_FOR_PICKUP"], empty: "Finished orders wait here for a rider." },
];

function riderText({ assignments: [open] }: KitchenOrder) {
  if (!open) return "Looking for a rider";
  if (open.status === "OFFERED") return "Asking a rider";
  return `${open.rider.user.name}, ${open.rider.plate}${open.arrivedAt ? " is here" : " is coming"}`;
}

export function KitchenBoard({ orders }: { orders: KitchenOrder[] }) {
  return (
    <div className="grid gap-4 md:grid-cols-3">
      {columns.map(({ title, statuses, empty }) => {
        const tickets = orders.filter((order) => statuses.includes(order.status));
        return (
          <section key={title} aria-label={title} className="rounded-md border border-line p-3">
            <h2 className="flex items-center justify-between px-1 pb-3 font-medium">{title}<span className="grid size-7 place-items-center rounded-full border border-line text-sm">{tickets.length}</span></h2>
            <ul className="space-y-3">
              {tickets.map((order) => (
                <li key={order.id} className="rounded-md bg-white p-4 border border-line">
                  <div className="flex items-center justify-between gap-2">
                    <p className="font-medium">#{orderCode(order.number)}</p>
                    <p className="flex items-center gap-1 text-xs text-ink-soft"><Clock className="size-3.5" aria-hidden="true" />{minutesAgo(order.createdAt)}</p>
                  </div>
                  <p className="text-sm text-ink-soft">{order.customerName}</p>
                  <ul className="my-3 space-y-1 border-y border-dashed border-line py-3 text-sm font-medium">
                    {order.items.map((item) => <li key={item.id}>{item.quantity} × {item.name}{item.options.length > 0 && <span className="block text-xs font-normal text-ink-soft">{item.options.join(", ")}</span>}</li>)}
                  </ul>
                  <p className="text-sm font-medium">{formatMoney(order.total)}</p>
                  <div className="mt-3 flex gap-2">
                    {order.status === "PENDING" && (
                      <>
                        <ActionButton size="sm" className="flex-1" action={advanceOrder.bind(null, order.id, "PENDING")}>Accept</ActionButton>
                        <ReasonButton size="sm" variant="outline" title={`Reject #${orderCode(order.number)}?`} submit="Reject order" action={rejectOrder.bind(null, order.id)}>Reject</ReasonButton>
                      </>
                    )}
                    {order.status === "ACCEPTED" && <ActionButton size="sm" className="flex-1" action={advanceOrder.bind(null, order.id, "ACCEPTED")}>Start preparing</ActionButton>}
                    {order.status === "PREPARING" && <ActionButton size="sm" className="flex-1" action={advanceOrder.bind(null, order.id, "PREPARING")}>Mark ready</ActionButton>}
                    {order.status === "READY_FOR_PICKUP" && <p className="flex items-center gap-2 text-sm text-ink-soft"><Bike className="size-4 shrink-0" aria-hidden="true" />{riderText(order)}</p>}
                  </div>
                </li>
              ))}
              {tickets.length === 0 && <li className="px-3 py-8 text-center text-sm text-ink-soft">{empty}</li>}
            </ul>
          </section>
        );
      })}
    </div>
  );
}
