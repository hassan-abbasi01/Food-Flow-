"use client";

import { RiderFields } from "@/components/account/rider-fields";
import { ServerForm } from "@/components/ui/server-form";
import { updateRiderProfile } from "@/server/actions";

export function RiderProfileForm({ value }: { value: { phone: string; city: string; vehicle: string; plate: string } }) {
  return <ServerForm action={updateRiderProfile} submit="Save profile" success="Profile saved"><RiderFields value={value} /></ServerForm>;
}
