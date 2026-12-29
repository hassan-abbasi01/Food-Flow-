"use client";

import { useState } from "react";
import { ActionButton } from "@/components/ui/action-button";
import { assignRider } from "@/server/actions";

export function AssignRider({ orderId, riders }: { orderId: string; riders: { id: string; city: string; user: { name: string } }[] }) {
  const [riderId, setRiderId] = useState("");
  if (riders.length === 0) return <p className="text-xs text-ink-soft">No free rider is online</p>;
  return (
    <div className="flex gap-2">
      <select aria-label="Choose a rider" value={riderId} onChange={(e) => setRiderId(e.target.value)} className="h-9 rounded-sm border border-line bg-white px-2 text-sm">
        <option value="">Choose rider</option>
        {riders.map((r) => <option key={r.id} value={r.id}>{r.user.name}, {r.city}</option>)}
      </select>
      <ActionButton size="sm" disabled={!riderId} action={() => assignRider(orderId, riderId)} success="Rider assigned">Assign</ActionButton>
    </div>
  );
}
