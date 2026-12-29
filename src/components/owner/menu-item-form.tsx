"use client";

import { Pencil, Plus, Trash2 } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { Field, Input, Select, Textarea } from "@/components/ui/field";
import { ServerForm } from "@/components/ui/server-form";
import type { MenuItemInput } from "@/lib/validation";
import { saveMenuItem } from "@/server/actions";
import type { getOwnerMenu } from "@/server/services/restaurants";
import { PhotoField } from "./photo-field";

export type OwnerItem = Awaited<ReturnType<typeof getOwnerMenu>>[number]["items"][number];
type Group = { key: string; name: string; required: boolean; max: number; options: { key: string; name: string; price: number }[] };

const newKey = () => Math.random().toString(36).slice(2);
const newOption = () => ({ key: newKey(), name: "", price: 0 });

function toGroups(item?: OwnerItem): Group[] {
  return (item?.optionGroups ?? []).map((g) => ({ key: g.id, name: g.name, required: g.minChoices > 0, max: g.maxChoices, options: g.options.map((o) => ({ key: o.id, name: o.name, price: o.price })) }));
}

/** Creates a new item, or edits one when "item" is given. */
export function MenuItemForm({ item, category, categories }: { item?: OwnerItem; category?: string; categories: string[] }) {
  const [open, setOpen] = useState(false);
  const [groups, setGroups] = useState<Group[]>([]);
  const edit = (key: string, part: Partial<Group>) => setGroups((old) => old.map((g) => (g.key === key ? { ...g, ...part } : g)));

  return (
    <>
      <Button variant={item ? "outline" : "primary"} size={item ? "sm" : "md"} aria-label={item ? `Edit ${item.name}` : undefined} onClick={() => { setGroups(toGroups(item)); setOpen(true); }}>
        {item ? <><Pencil /> Edit</> : <><Plus /> Add item</>}
      </Button>
      <Dialog open={open} onClose={() => setOpen(false)} title={item ? "Edit item" : "Add item"}>
        {open && (
          <ServerForm
            submit="Save item"
            success="Menu saved"
            onDone={() => setOpen(false)}
            action={(values) =>
              saveMenuItem({
                ...(values as unknown as MenuItemInput),
                id: item?.id,
                optionGroups: groups.map((g) => ({ name: g.name, minChoices: g.required ? 1 : 0, maxChoices: g.max, options: g.options.map(({ name, price }) => ({ name, price })) })),
              })
            }
          >
            <Field label="Name"><Input name="name" defaultValue={item?.name} required minLength={2} maxLength={60} /></Field>
            <Field label="Description"><Textarea name="description" rows={2} defaultValue={item?.description} required minLength={3} maxLength={200} /></Field>
            <div className="grid grid-cols-2 gap-4">
              <Field label="Price in rupees"><Input name="price" type="number" min={1} step={1} defaultValue={item?.price} required /></Field>
              <Field label="Category"><Input name="category" list="categories" defaultValue={category} required minLength={2} maxLength={40} /></Field>
              <datalist id="categories">{categories.map((c) => <option key={c} value={c} />)}</datalist>
            </div>
            <PhotoField initial={item?.image} />

            {groups.map((group) => (
              <fieldset key={group.key} className="space-y-3 rounded-md border border-line p-4">
                <legend className="sr-only">Options</legend>
                <div className="flex items-end gap-2">
                  <Field label="Option title" className="flex-1"><Input value={group.name} placeholder="Size" onChange={(e) => edit(group.key, { name: e.target.value })} /></Field>
                  <Button variant="danger" aria-label="Remove this option" onClick={() => setGroups(groups.filter((g) => g.key !== group.key))}><Trash2 /></Button>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <Field label="Customer must choose"><Select value={group.required ? "yes" : "no"} onChange={(e) => edit(group.key, { required: e.target.value === "yes" })}><option value="yes">Yes</option><option value="no">No</option></Select></Field>
                  <Field label="Most choices"><Input type="number" min={1} max={group.options.length} value={group.max} onChange={(e) => edit(group.key, { max: Number(e.target.value) })} /></Field>
                </div>
                {group.options.map((option, i) => {
                  const change = (part: object) => edit(group.key, { options: group.options.map((o) => (o.key === option.key ? { ...o, ...part } : o)) });
                  return (
                    <div key={option.key} className="flex items-end gap-2">
                      <Field label={`Choice ${i + 1}`} className="flex-1"><Input value={option.name} onChange={(e) => change({ name: e.target.value })} /></Field>
                      <Field label="Extra price" className="w-28"><Input type="number" min={0} value={option.price} onChange={(e) => change({ price: Number(e.target.value) })} /></Field>
                      <Button variant="danger" className="px-3" aria-label={`Remove choice ${i + 1}`} disabled={group.options.length === 1} onClick={() => edit(group.key, { options: group.options.filter((o) => o.key !== option.key) })}><Trash2 /></Button>
                    </div>
                  );
                })}
                <Button variant="outline" size="sm" onClick={() => edit(group.key, { options: [...group.options, newOption()] })}><Plus /> Add choice</Button>
              </fieldset>
            ))}
            <Button variant="outline" className="mr-3" onClick={() => setGroups([...groups, { key: newKey(), name: "", required: true, max: 1, options: [newOption()] }])}><Plus /> Add options, like size</Button>
          </ServerForm>
        )}
      </Dialog>
    </>
  );
}
