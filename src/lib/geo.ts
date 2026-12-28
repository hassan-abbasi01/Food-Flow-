import type { LatLng } from "./types";

export const ISLAMABAD: LatLng = [33.6995, 73.0363];
const METRES_PER_DEGREE = 111_195;
const toRadians = (degrees: number) => (degrees * Math.PI) / 180;

/** Straight-line distance between two points in metres (Haversine formula). */
export function distanceMetres([lat1, lng1]: LatLng, [lat2, lng2]: LatLng): number {
  const dLat = toRadians(lat2 - lat1);
  const dLng = toRadians(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRadians(lat1)) * Math.cos(toRadians(lat2)) * Math.sin(dLng / 2) ** 2;
  return 2 * 6_371_000 * Math.asin(Math.sqrt(a));
}

export function routeLength(route: LatLng[]): number {
  return route.slice(1).reduce((sum, point, i) => sum + distanceMetres(route[i], point), 0);
}

/** Finds the closest place on the route to a position, and the road still ahead of it. */
export function followRoute(route: LatLng[], position: LatLng) {
  const lngScale = Math.cos(toRadians(position[0]));
  let best = { gap: Infinity, index: 0, point: route[0] };
  for (let i = 0; i < route.length - 1; i++) {
    const [a, b] = [route[i], route[i + 1]];
    const abx = (b[1] - a[1]) * lngScale;
    const aby = b[0] - a[0];
    const apx = (position[1] - a[1]) * lngScale;
    const apy = position[0] - a[0];
    const lengthSquared = abx * abx + aby * aby;
    const t = lengthSquared === 0 ? 0 : Math.min(1, Math.max(0, (apx * abx + apy * aby) / lengthSquared));
    const gap = Math.hypot(apx - t * abx, apy - t * aby) * METRES_PER_DEGREE;
    if (gap < best.gap) best = { gap, index: i, point: [a[0] + aby * t, a[1] + (b[1] - a[1]) * t] };
  }
  const ahead = [best.point, ...route.slice(best.index + 1)];
  return { ahead, metresLeft: routeLength(ahead), metresOff: best.gap };
}
