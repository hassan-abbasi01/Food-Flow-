"use client";

import dynamic from "next/dynamic";

/** Leaflet needs the browser's window object, so it must not run on the server. */
export const DeliveryMap = dynamic(() => import("./leaflet-map"), {
  ssr: false,
  loading: () => (
    <div className="grid size-full animate-pulse place-items-center bg-ink/8 text-sm text-ink-soft">Loading map</div>
  ),
});
