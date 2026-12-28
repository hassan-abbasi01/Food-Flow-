import type { Metadata } from "next";
import { PageTitle } from "@/components/dashboard/dashboard-shell";
import { KitchenBoard } from "@/components/dashboard/kitchen-board";
import { AutoRefresh } from "@/components/ui/auto-refresh";
import { Badge } from "@/components/ui/badge";
import { formatHours, isWithinHours } from "@/lib/hours";
import { getKitchen } from "@/server/services/restaurants";
import { requirePageRole } from "@/server/session";

export const metadata: Metadata = { title: "Kitchen" };

export default async function OwnerPage() {
  const { restaurant, orders } = await getKitchen(await requirePageRole("/owner", "RESTAURANT_OWNER"));
  const open = restaurant.status === "APPROVED" && restaurant.acceptingOrders && isWithinHours(restaurant.opensAt, restaurant.closesAt);
  return (
    <>
      <AutoRefresh seconds={8} />
      <PageTitle title={restaurant.name} text={formatHours(restaurant.opensAt, restaurant.closesAt)}>
        <Badge tone={open ? "good" : "neutral"}>{restaurant.status === "SUSPENDED" ? "Suspended by an admin" : open ? "Taking orders" : "Not taking orders"}</Badge>
      </PageTitle>
      <KitchenBoard orders={orders} />
    </>
  );
}
