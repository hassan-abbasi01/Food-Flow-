import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { AutoRefresh } from "@/components/ui/auto-refresh";
import { StatusBadge } from "@/components/ui/badge";
import { ButtonLink } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/field";
import { formatDateTime, orderCode } from "@/lib/format";
import { formatMoney } from "@/lib/money";
import { isFinished } from "@/lib/order-state";
import { listMyOrders } from "@/server/services/orders";
import { requirePageRole } from "@/server/session";

export const metadata: Metadata = { title: "My orders" };

export default async function OrdersPage() {
  const orders = await listMyOrders(await requirePageRole("/orders", "CUSTOMER"));
  const groups = [
    { title: "Active", orders: orders.filter((order) => !isFinished(order.status)) },
    { title: "Past orders", orders: orders.filter((order) => isFinished(order.status)) },
  ].filter((group) => group.orders.length);

  return (
    <div className="mx-auto max-w-4xl px-4 pt-10 sm:px-8">
      <AutoRefresh seconds={15} />
      <h1 className="mb-6 text-3xl font-semibold sm:text-4xl">My orders</h1>
      {groups.length === 0 && <EmptyState title="No orders yet" text="Your orders and their live progress will show here."><ButtonLink href="/restaurants">Find food</ButtonLink></EmptyState>}
      {groups.map((group) => (
        <section key={group.title} className="mb-10">
          <h2 className="mb-3 text-xl font-medium">{group.title}</h2>
          <ul className="space-y-3">
            {group.orders.map((order) => (
              <li key={order.id}>
                <Link href={`/orders/${order.id}`} className="flex items-center gap-4 rounded-md bg-white p-4 border border-line transition hover:shadow-lift">
                  <Image src={order.restaurant.image} alt="" width={72} height={72} className="size-18 rounded-sm object-cover" />
                  <div className="min-w-0 flex-1">
                    <p className="font-medium">{order.restaurant.name}</p>
                    <p className="truncate text-sm text-ink-soft">{order.items.map((item) => `${item.quantity} × ${item.name}`).join(", ")}</p>
                    <p className="text-xs text-ink-soft">#{orderCode(order.number)}, {formatDateTime(order.createdAt)}</p>
                  </div>
                  <div className="space-y-1.5 text-right"><StatusBadge status={order.status} /><p className="font-medium">{formatMoney(order.total)}</p></div>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}
