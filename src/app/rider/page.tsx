import type { Metadata } from "next";
import { OnlineSwitch } from "@/components/rider/online-switch";
import { ActiveDelivery, OfferCard } from "@/components/rider/rider-console";
import { ShareLocation } from "@/components/rider/share-location";
import { AutoRefresh } from "@/components/ui/auto-refresh";
import { EmptyState } from "@/components/ui/field";
import { getRiderHome } from "@/server/services/riders";
import { getLiveDelivery } from "@/server/services/tracking";
import { requirePageRole } from "@/server/session";

export const metadata: Metadata = { title: "Rider" };

export default async function RiderPage() {
  const user = await requirePageRole("/rider", "RIDER");
  const { rider, assignment } = await getRiderHome(user);
  const delivering = assignment?.status === "ACCEPTED";
  const live = delivering ? await getLiveDelivery(assignment.id) : null;

  return (
    <>
      <h1 className="mb-4 text-2xl font-medium">Hello, {user.name.split(" ")[0]}</h1>
      {rider.status === "SUSPENDED" ? (
        <EmptyState title="Your account is suspended" text="Please contact the FoodFlow team." />
      ) : (
        <>
          <OnlineSwitch online={rider.online} />
          {rider.online && <><AutoRefresh seconds={5} whenHidden /><ShareLocation delivering={delivering} /></>}
          {delivering ? (
            <ActiveDelivery assignment={assignment} live={live} />
          ) : assignment ? (
            <OfferCard assignment={assignment} />
          ) : rider.online ? (
            <EmptyState title="Waiting for an order" text={`Keep this page open. When a restaurant in ${rider.city} has food ready, the request shows here and you can accept or reject it.`} />
          ) : (
            <EmptyState title="Take a break" text="You will not get delivery requests while you are offline, and your location is not shared." />
          )}
        </>
      )}
    </>
  );
}
