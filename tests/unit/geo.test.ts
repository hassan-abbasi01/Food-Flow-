import { describe, expect, it } from "vitest";
import { distanceMetres, followRoute, routeLength } from "@/lib/geo";
import type { LatLng } from "@/lib/types";
import savedRoute from "../fixtures/route.json";

const route = savedRoute as LatLng[];

describe("geo", () => {
  it("measures one degree of latitude as about 111 km", () => {
    expect(distanceMetres([33, 73], [34, 73])).toBeCloseTo(111_195, -2);
  });
  it("matches the road length reported by the routing service (7,291 m)", () => {
    expect(Math.abs(routeLength(route) - 7291)).toBeLessThan(75);
  });
  it("shortens the route as the rider moves along it", () => {
    const start = followRoute(route, route[0]);
    const middle = followRoute(route, route[40]);
    expect(start.metresLeft).toBeCloseTo(routeLength(route), 0);
    expect(middle.metresOff).toBeLessThan(1);
    expect(middle.metresLeft).toBeLessThan(start.metresLeft);
    expect(followRoute(route, route.at(-1)!).metresLeft).toBeLessThan(1);
  });
  it("notices when the rider leaves the route", () => {
    const straight: LatLng[] = [[33.7, 73.0], [33.7, 73.02]];
    const { metresOff, ahead } = followRoute(straight, [33.702, 73.01]);
    expect(metresOff).toBeGreaterThan(200);
    expect(metresOff).toBeLessThan(245);
    expect(ahead[0][1]).toBeCloseTo(73.01, 4);
  });
});
