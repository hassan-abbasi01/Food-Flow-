"use client";

import { Plus } from "lucide-react";
import { useState } from "react";
import { ActionButton } from "@/components/ui/action-button";
import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { deleteAddress } from "@/server/actions";
import { AddressForm, type SavedAddress } from "./address-form";

export function AddressList({ addresses }: { addresses: SavedAddress[] }) {
  const [editing, setEditing] = useState<SavedAddress | "new" | null>(null);
  return (
    <>
      <ul className="divide-y divide-line">
        {addresses.map((address) => (
          <li key={address.id} className="flex flex-wrap items-center justify-between gap-3 py-4">
            <div><p className="font-semibold">{address.label}</p><p className="text-sm text-ink-soft">{address.line}, {address.area}, {address.city}</p><p className="text-sm text-ink-soft">{address.phone}</p></div>
            <div className="flex gap-2">
              <Button variant="outline" size="sm" onClick={() => setEditing(address)}>Edit</Button>
              <ActionButton variant="danger" size="sm" action={() => deleteAddress(address.id)} confirm="Delete this address?">Delete</ActionButton>
            </div>
          </li>
        ))}
      </ul>
      <Button variant="outline" className="mt-3" onClick={() => setEditing("new")}><Plus /> Add an address</Button>
      <Dialog open={editing !== null} onClose={() => setEditing(null)} title={editing === "new" ? "Add an address" : "Edit address"}>
        {editing && <AddressForm address={editing === "new" ? undefined : editing} onDone={() => setEditing(null)} />}
      </Dialog>
    </>
  );
}
