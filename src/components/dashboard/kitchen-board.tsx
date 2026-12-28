"use client";

import { Bike, Clock } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { useToast } from "@/components/ui/toast";
import { formatMoney } from "@/lib/money";
import type { KitchenOrder } from "@/mocks/dashboards";

const columns: { stage: KitchenOrder["stage"]; title: string; empty: string }[] = [
  { stage: "new", title: "New orders", empty: "New orders will show here." },
  { stage: "preparing", title: "Preparing", empty: "Accept an order to start cooking." },
  { stage: "ready", title: "Ready for pickup", empty: "Finished orders wait here for a rider." },
];

/** Demo only: moves tickets on this screen. Module 7 saves each change on the server. */
export function KitchenBoard({ initial }: { initial: KitchenOrder[] }) {
  const [orders, setOrders] = useState(initial);
  const toast = useToast();

  function move(id: string, stage: KitchenOrder["stage"], message: string) {
    setOrders((old) => old.map((order) => (order.id === id ? { ...order, stage } : order)));
    toast(`Demo: order #${id} ${message}`);
  }
  function reject(id: string) {
    setOrders((old) => old.filter((order) => order.id !== id));
    toast(`Demo: order #${id} rejected`);
  }

  return (
    <div className="grid gap-4 md:grid-cols-3">
      {columns.map(({ stage, title, empty }) => {
        const tickets = orders.filter((order) => order.stage === stage);
        return (
          <section key={stage} aria-label={title} className="rounded-2xl bg-ink/5 p-3">
            <h3 className="flex items-center justify-between px-1 pb-3 font-bold">{title}<span className="grid size-7 place-items-center rounded-full bg-white text-sm">{tickets.length}</span></h3>
            <ul className="space-y-3">
              {tickets.map((order) => (
                <li key={order.id} className="rounded-xl bg-white p-4 shadow-card">
                  <div className="flex items-center justify-between gap-2">
                    <p className="font-bold">#{order.id}</p>
                    <p className="flex items-center gap-1 text-xs text-ink-soft"><Clock className="size-3.5" aria-hidden="true" />{order.minutesAgo} min ago</p>
                  </div>
                  <p className="text-sm text-ink-soft">{order.customer}</p>
                  <ul className="my-3 border-y border-dashed border-ink/20 py-3 text-sm font-medium">{order.items.map((item) => <li key={item}>{item}</li>)}</ul>
                  <p className="text-sm font-bold">{formatMoney(order.total)}</p>
                  {stage === "new" && (
                    <div className="mt-3 flex gap-2">
                      <Button size="sm" className="flex-1" onClick={() => move(order.id, "preparing", "accepted")}>Accept</Button>
                      <Button size="sm" variant="outline" onClick={() => reject(order.id)}>Reject</Button>
                    </div>
                  )}
                  {stage === "preparing" && <Button size="sm" variant="dark" className="mt-3 w-full" onClick={() => move(order.id, "ready", "is ready for pickup")}>Mark ready</Button>}
                  {stage === "ready" && <p className="mt-3 flex items-center gap-2 text-sm text-ink-soft"><Bike className="size-4" aria-hidden="true" />{order.rider ?? "Waiting for a rider"}</p>}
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
