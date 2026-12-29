"use client";

import { MapPin, MapPinOff } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { cn } from "@/lib/cn";

type State = "waiting" | "sharing" | "denied" | "problem";
const text: Record<State, string> = {
  waiting: "Finding your location. Allow it if your browser asks.",
  sharing: "Your location is being shared",
  denied: "Location is blocked. Allow it in your browser's site settings, so customers can follow the delivery.",
  problem: "Your location could not be sent. Trying again.",
};

/**
 * Reads the real GPS of this device while the rider is online and sends it to the server:
 * every 6 seconds during a delivery, and once a minute while waiting, to find the nearest rider.
 * Going offline removes this component, which stops the GPS.
 */
export function ShareLocation({ delivering }: { delivering: boolean }) {
  const [state, setState] = useState<State>("waiting");
  const router = useRouter();

  useEffect(() => {
    if (!navigator.geolocation) {
      const timer = setTimeout(() => setState("problem"));
      return () => clearTimeout(timer);
    }
    const every = delivering ? 6_000 : 60_000;
    let latest: GeolocationPosition | null = null;
    let sentAt = 0;
    let sending = false;

    async function send() {
      const reading = latest;
      // Never send an old reading: the customer must see when the GPS has stopped.
      // The one second lets the timer below pass, as it can run a moment early.
      if (!reading || sending || Date.now() - sentAt < every - 1_000 || Date.now() - reading.timestamp > 30_000) return;
      sending = true;
      sentAt = Date.now();
      const { latitude, longitude, accuracy } = reading.coords;
      try {
        const response = await fetch("/api/rider/location", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ lat: latitude, lng: longitude, accuracy }) });
        setState(response.ok ? "sharing" : "problem");
        if (response.ok && latest === reading) latest = null; // each reading is sent once
        if (response.ok && delivering) router.refresh();
      } catch {
        setState("problem");
      } finally {
        sending = false;
      }
    }

    const watch = navigator.geolocation.watchPosition(
      (position) => {
        latest = position;
        void send();
      },
      (error) => setState(error.code === error.PERMISSION_DENIED ? "denied" : "problem"),
      { enableHighAccuracy: delivering, maximumAge: 5_000, timeout: 20_000 },
    );
    // A rider who stands still gets no new readings, so ask again now and then.
    const timer = setInterval(() => {
      void send(); // a reading that came too soon after the last one is still waiting
      navigator.geolocation.getCurrentPosition((position) => { latest = position; void send(); }, () => {}, { enableHighAccuracy: delivering, maximumAge: 5_000, timeout: 10_000 });
    }, every);
    return () => {
      navigator.geolocation.clearWatch(watch);
      clearInterval(timer);
    };
  }, [delivering, router]);

  const bad = state === "denied" || state === "problem";
  return (
    <p role="status" className={cn("mb-5 flex items-center gap-2 rounded-sm border bg-white px-4 py-3 text-sm font-medium", bad ? "border-accent-yellow" : "border-accent-green")}>
      {bad ? <MapPinOff className="size-4 shrink-0" aria-hidden="true" /> : <MapPin className="size-4 shrink-0" aria-hidden="true" />}{text[state]}
    </p>
  );
}
