"use client";

import { LocateFixed } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import type { LatLng } from "@/lib/types";
import { PinMap } from "./delivery-map";

/** Map pin for forms. It fills the hidden "lat" and "lng" fields. */
export function LocationField({ initial = null }: { initial?: LatLng | null }) {
  const [value, setValue] = useState<LatLng | null>(initial);
  const [message, setMessage] = useState("Tap the map to place the pin at the entrance.");

  function useMyLocation() {
    if (!navigator.geolocation) return setMessage("This browser cannot share a location. Tap the map instead.");
    setMessage("Finding your location");
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => {
        setValue([coords.latitude, coords.longitude]);
        setMessage(`Found within about ${Math.round(coords.accuracy)} m. Drag the pin if it is not exact.`);
      },
      () => setMessage("Your location is not available. Tap the map instead."),
      { enableHighAccuracy: true, timeout: 10_000 },
    );
  }

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-sm font-semibold">Place on the map</p>
        <Button variant="outline" size="sm" onClick={useMyLocation}><LocateFixed /> Use my location</Button>
      </div>
      <div className="isolate mt-2 h-64 overflow-hidden rounded-xl border border-line"><PinMap value={value} onChange={setValue} /></div>
      <p role="status" className="mt-1.5 text-xs text-ink-soft">{value && message.startsWith("Tap") ? "Pin placed. Drag it to adjust." : message}</p>
      <input type="hidden" name="lat" value={value?.[0] ?? ""} />
      <input type="hidden" name="lng" value={value?.[1] ?? ""} />
    </div>
  );
}
