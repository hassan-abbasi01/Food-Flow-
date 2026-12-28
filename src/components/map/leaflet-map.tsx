"use client";

import "leaflet/dist/leaflet.css";
import L from "leaflet";
import { MapContainer, Marker, Polyline, TileLayer, Tooltip } from "react-leaflet";
import type { LatLng } from "@/lib/types";

const svg = (paths: string) =>
  `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.200" stroke-linecap="round" stroke-linejoin="round">${paths}</svg>`;

const pin = (kind: string, size: number, paths: string) =>
  L.divIcon({
    className: "",
    html: `<div class="ff-pin ff-pin-${kind}">${svg(paths)}</div>`,
    iconSize: [size, size],
    iconAnchor: [size / 2, size / 2],
  });

const icons = {
  restaurant: pin("restaurant", 38, '<path d="M4 3v7a3 3 0 0 0 6 0V3M7 3v18M19 14V3c-3 1-4 4-4 7v4h4zm0 0v7"/>'),
  customer: pin("customer", 38, '<path d="M4 11l8-7 8 7v9h-5v-6H9v6H4z"/>'),
  rider: pin("rider", 46, '<circle cx="6" cy="17" r="3"/><circle cx="18" cy="17" r="3"/><path d="M9 17h4l3-8h-3M16 9l2 5M5 11h6l2 3"/>'),
};

export default function LeafletMap({ restaurant, customer, rider, route, ahead }: {
  restaurant: { name: string; position: LatLng };
  customer: { name: string; position: LatLng };
  rider: { name: string; position: LatLng };
  route: LatLng[];
  ahead: LatLng[];
}) {
  return (
    <MapContainer bounds={L.latLngBounds(route)} boundsOptions={{ padding: [44, 44] }} scrollWheelZoom={false} className="size-full">
      <TileLayer
        url="https://tile.openstreetmap.org/{z}/{x}/{y}.png"
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
      />
      <Polyline positions={route} pathOptions={{ color: "#8d8588", weight: 5, opacity: 0.7 }} />
      <Polyline positions={ahead} pathOptions={{ color: "#1d5fd1", weight: 5 }} />
      <Marker position={restaurant.position} icon={icons.restaurant} title={restaurant.name} alt={restaurant.name}>
        <Tooltip>{restaurant.name}</Tooltip>
      </Marker>
      <Marker position={customer.position} icon={icons.customer} title={customer.name} alt={customer.name}>
        <Tooltip>{customer.name}</Tooltip>
      </Marker>
      <Marker position={rider.position} icon={icons.rider} title={rider.name} alt={rider.name} zIndexOffset={1000}>
        <Tooltip>{rider.name}</Tooltip>
      </Marker>
    </MapContainer>
  );
}
