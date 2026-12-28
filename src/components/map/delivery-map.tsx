"use client";

import dynamic from "next/dynamic";

const loading = () => <div className="grid size-full animate-pulse place-items-center bg-ink/8 text-sm text-ink-soft">Loading map</div>;

/** Leaflet needs the browser's window object, so these must not run on the server. */
export const DeliveryMap = dynamic(() => import("./leaflet-map").then((m) => m.LeafletMap), { ssr: false, loading });
export const PinMap = dynamic(() => import("./leaflet-map").then((m) => m.PinMap), { ssr: false, loading });
