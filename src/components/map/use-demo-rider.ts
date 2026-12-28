"use client";

import { useEffect, useMemo, useState } from "react";
import { estimateMinutes, routeLength, splitRoute } from "@/lib/geo";
import type { LatLng } from "@/lib/types";

const SPEED_KMH = 25;
/** The demo plays faster than real life so that the movement is easy to see. */
const PLAYBACK = 4;

/**
 * DEMO MODE. Moves an imaginary rider along a saved route, then starts again.
 * These are not GPS coordinates. Module 10 replaces this with real locations.
 */
export function useDemoRider(route: LatLng[], startAt = 0.33) {
  const total = useMemo(() => routeLength(route), [route]);
  const [travelled, setTravelled] = useState(total * startAt);

  useEffect(() => {
    const metresPerSecond = (SPEED_KMH * 1000) / 3600;
    const timer = setInterval(() => {
      setTravelled((metres) => (metres >= total ? total * startAt : metres + metresPerSecond * PLAYBACK));
    }, 1000);
    return () => clearInterval(timer);
  }, [total, startAt]);

  const { position, ahead } = splitRoute(route, travelled);
  const remaining = Math.max(0, total - travelled);
  return { position, ahead, remainingKm: remaining / 1000, minutes: estimateMinutes(remaining, SPEED_KMH) };
}
