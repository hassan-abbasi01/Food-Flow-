"use client";

import "leaflet/dist/leaflet.css";
import L from "leaflet";
import { useEffect } from "react";
import { MapContainer, Marker, Polyline, TileLayer, Tooltip, useMap, useMapEvents } from "react-leaflet";
import { MAP_CENTRE } from "@/lib/cities";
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

const Tiles = () => (
  <TileLayer
    url="https://tile.openstreetmap.org/{z}/{x}/{y}.png"
    attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
  />
);

/** Fits the map once, and again only when a rider appears. Later updates keep the user's own zoom. */
function FitOnce({ points, hasRider }: { points: LatLng[]; hasRider: boolean }) {
  const map = useMap();
  useEffect(() => {
    map.fitBounds(L.latLngBounds(points), { padding: [48, 48], maxZoom: 16 });
    // eslint-disable-next-line react-hooks/exhaustive-deps -- "points" changes on every GPS update
  }, [map, hasRider]);
  return null;
}

type Place = { name: string; position: LatLng };

export function LeafletMap({ restaurant, customer, rider, ahead = [] }: { restaurant: Place; customer?: Place; rider?: Place; ahead?: LatLng[] }) {
  const places = [restaurant, customer, rider].filter((place) => place !== undefined);
  return (
    <MapContainer center={restaurant.position} zoom={14} scrollWheelZoom={false} className="size-full">
      <Tiles />
      <FitOnce points={places.map((place) => place.position)} hasRider={rider !== undefined} />
      {ahead.length > 1 && <Polyline positions={ahead} pathOptions={{ color: "#146ef5", weight: 5 }} />}
      <Marker position={restaurant.position} icon={icons.restaurant} title={restaurant.name} alt={restaurant.name}><Tooltip>{restaurant.name}</Tooltip></Marker>
      {customer && <Marker position={customer.position} icon={icons.customer} title={customer.name} alt={customer.name}><Tooltip>{customer.name}</Tooltip></Marker>}
      {rider && <Marker position={rider.position} icon={icons.rider} title={rider.name} alt={rider.name} zIndexOffset={1000}><Tooltip>{rider.name}</Tooltip></Marker>}
    </MapContainer>
  );
}

function PinEvents({ value, onChange }: { value: LatLng | null; onChange: (value: LatLng) => void }) {
  const map = useMap();
  useMapEvents({ click: (event) => onChange([event.latlng.lat, event.latlng.lng]) });
  useEffect(() => {
    if (value && !map.getBounds().contains(value)) map.setView(value, 16);
  }, [map, value]);
  return null;
}

/** Click the map, or drag the pin, to choose a place. */
export function PinMap({ value, onChange }: { value: LatLng | null; onChange: (value: LatLng) => void }) {
  return (
    <MapContainer center={value ?? MAP_CENTRE} zoom={value ? 16 : 11} scrollWheelZoom={false} className="size-full">
      <Tiles />
      <PinEvents value={value} onChange={onChange} />
      {value && (
        <Marker
          position={value}
          icon={icons.customer}
          alt="Chosen place"
          draggable
          eventHandlers={{ dragend: (event) => { const { lat, lng } = (event.target as L.Marker).getLatLng(); onChange([lat, lng]); } }}
        />
      )}
    </MapContainer>
  );
}
