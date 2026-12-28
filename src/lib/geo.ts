import type { LatLng } from "./types";

const EARTH_RADIUS_M = 6_371_000;
const toRadians = (degrees: number) => (degrees * Math.PI) / 180;

/** Straight-line distance between two points in metres (Haversine formula). */
export function distanceMetres([lat1, lng1]: LatLng, [lat2, lng2]: LatLng): number {
  const dLat = toRadians(lat2 - lat1);
  const dLng = toRadians(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRadians(lat1)) * Math.cos(toRadians(lat2)) * Math.sin(dLng / 2) ** 2;
  return 2 * EARTH_RADIUS_M * Math.asin(Math.sqrt(a));
}

export function routeLength(route: LatLng[]): number {
  return route.slice(1).reduce((sum, point, i) => sum + distanceMetres(route[i], point), 0);
}

/** Splits a route at a travelled distance: where the rider is, and the road still ahead. */
export function splitRoute(route: LatLng[], travelled: number) {
  if (route.length === 0) throw new Error("A route needs at least one point");
  let left = Math.max(0, travelled);
  for (let i = 0; i < route.length - 1; i++) {
    const [from, to] = [route[i], route[i + 1]];
    const step = distanceMetres(from, to);
    if (left < step) {
      const t = left / step;
      const position: LatLng = [from[0] + (to[0] - from[0]) * t, from[1] + (to[1] - from[1]) * t];
      return { position, ahead: [position, ...route.slice(i + 1)] };
    }
    left -= step;
  }
  const position = route[route.length - 1];
  return { position, ahead: [position] };
}

/** Whole minutes to cover a distance. Always an estimate, never a promise. */
export function estimateMinutes(metres: number, speedKmh: number): number {
  return Math.ceil(metres / ((speedKmh * 1000) / 60));
}
