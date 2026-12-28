import "server-only";
import { followRoute } from "@/lib/geo";
import type { LatLng } from "@/lib/types";
import { db } from "../db";
import type { Actor } from "../session";

type Route = { points: LatLng[]; metres: number; seconds: number };

const ROUTING_URL = process.env.ROUTING_URL || "https://router.project-osrm.org";
const STALE_AFTER_MS = 60_000;
const RETRY_ROUTE_MS = 20_000;
const OFF_ROUTE_METRES = 150;

/** Asks the free OSRM service for a road route. Only coordinates are sent. Returns null on any failure. */
async function fetchRoute(stops: LatLng[]): Promise<Route | null> {
  const path = stops.map(([lat, lng]) => `${lng.toFixed(5)},${lat.toFixed(5)}`).join(";");
  try {
    const response = await fetch(`${ROUTING_URL}/route/v1/driving/${path}?overview=full&geometries=geojson`, { signal: AbortSignal.timeout(5000), cache: "no-store" });
    if (!response.ok) return null;
    const route = (await response.json()).routes?.[0];
    if (!route?.geometry?.coordinates?.length) return null;
    return {
      points: route.geometry.coordinates.map(([lng, lat]: [number, number]) => [lat, lng]),
      metres: route.distance,
      seconds: route.duration,
    };
  } catch {
    return null;
  }
}

/**
 * Where the rider is, the road ahead and an estimated arrival, for one active assignment.
 * The route is saved and reused; a new one is requested only if the rider leaves it.
 */
export async function getLiveDelivery(assignmentId: string) {
  const assignment = await db.riderAssignment.findFirst({
    where: { id: assignmentId, status: "ACCEPTED" },
    include: { order: { include: { restaurant: true } }, rider: { include: { location: true } } },
  });
  const location = assignment?.rider.location;
  if (!assignment || !location) return null;

  const { order } = assignment;
  const position: LatLng = [location.lat, location.lng];
  const home: LatLng = [order.lat, order.lng];
  const stage = order.status === "READY_FOR_PICKUP" ? "pickup" : "delivery";
  const stops: LatLng[] = stage === "pickup" ? [position, [order.restaurant.lat, order.restaurant.lng], home] : [position, home];
  const stale = Date.now() - location.recordedAt.getTime() > STALE_AFTER_MS;

  let route = assignment.routeStage === stage ? (assignment.route as Route | null) : null;
  let progress = route && followRoute(route.points, position);
  const stageChanged = assignment.routeStage !== stage;
  const mayTry = !assignment.routeTriedAt || stageChanged || Date.now() - assignment.routeTriedAt.getTime() > RETRY_ROUTE_MS;

  if (!stale && mayTry && (!progress || progress.metresOff > OFF_ROUTE_METRES)) {
    // Claim the try first, so several open screens do not all call the service.
    const { count } = await db.riderAssignment.updateMany({
      where: { id: assignmentId, routeTriedAt: assignment.routeTriedAt },
      data: { routeTriedAt: new Date() },
    });
    if (count) {
      route = await fetchRoute(stops);
      progress = route && followRoute(route.points, position);
      await db.riderAssignment.update({ where: { id: assignmentId }, data: { route: route ?? undefined, routeStage: route ? stage : null } });
    }
  }

  const onRoute = route && progress && progress.metresOff <= OFF_ROUTE_METRES * 2;
  return {
    position,
    accuracy: Math.round(location.accuracy),
    updatedAt: location.recordedAt,
    stale,
    ahead: onRoute ? progress!.ahead : [],
    metresLeft: onRoute ? Math.round(progress!.metresLeft) : null,
    // No route or an old position means no estimate. We never guess.
    etaMinutes: onRoute && !stale ? Math.max(1, Math.ceil((route!.seconds * (progress!.metresLeft / route!.metres)) / 60)) : null,
  };
}

/** The tracking page. Returns null for anyone who is not this order's customer or an admin. */
export async function getTrackedOrder(actor: Actor, orderId: string) {
  const order = await db.order.findFirst({
    where: { id: orderId, ...(actor.role === "ADMIN" ? {} : { customerId: actor.id }) },
    include: {
      restaurant: { select: { name: true, phone: true, lat: true, lng: true, slug: true } },
      items: true,
      history: { orderBy: { createdAt: "asc" } },
      payment: true,
      review: true,
      assignments: {
        where: { status: { in: ["ACCEPTED", "COMPLETED"] } },
        select: {
          id: true,
          status: true,
          rider: { select: { phone: true, vehicle: true, plate: true, ratingSum: true, ratingCount: true, user: { select: { name: true } }, _count: { select: { assignments: { where: { status: "COMPLETED" } } } } } },
        },
      },
    },
  });
  if (!order) return null;
  const assignment = order.assignments[0] ?? null;
  const live = assignment?.status === "ACCEPTED" ? await getLiveDelivery(assignment.id) : null;
  return { order, assignment, live };
}
