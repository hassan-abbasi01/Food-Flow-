import { describe, expect, it } from "vitest";
import { distanceMetres, estimateMinutes, routeLength, splitRoute } from "@/lib/geo";
import type { LatLng } from "@/lib/types";
import demoRoute from "@/mocks/demo-route.json";

const route = demoRoute as LatLng[];

describe("geo", () => {
  it("measures one degree of latitude as about 111 km", () => {
    expect(distanceMetres([33, 73], [34, 73])).toBeCloseTo(111_195, -2);
  });

  it("matches the road length reported by the routing service (7,291 m)", () => {
    expect(Math.abs(routeLength(route) - 7291)).toBeLessThan(75);
  });

  it("keeps travelled plus remaining distance equal to the whole route", () => {
    const { ahead } = splitRoute(route, 3000);
    expect(routeLength(ahead) + 3000).toBeCloseTo(routeLength(route), 0);
  });

  it("stays on the route before the start and after the end", () => {
    expect(splitRoute(route, -10).position).toEqual(route[0]);
    expect(splitRoute(route, 1e9).position).toEqual(route.at(-1));
  });

  it("estimates minutes from distance and speed, rounded up", () => {
    expect(estimateMinutes(5000, 25)).toBe(12);
    expect(estimateMinutes(5001, 25)).toBe(13);
    expect(estimateMinutes(0, 25)).toBe(0);
  });
});
