"use client";

import { Plus } from "lucide-react";
import { useState, useTransition } from "react";
import { RestaurantFields } from "@/components/owner/restaurant-fields";
import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { Field, Input } from "@/components/ui/field";
import { ServerForm } from "@/components/ui/server-form";
import { useToast } from "@/components/ui/toast";
import { createRestaurant, resetOwnerPassword } from "@/server/actions";

type Login = { email: string; password: string };

/** The password is shown once and kept only on this screen. The database has just its hash. */
function LoginDetails({ login, onDone }: { login: Login; onDone: () => void }) {
  return (
    <div className="space-y-4">
      <p className="text-ink-soft">Give these to the owner. The password is shown only once. The owner can change it in Settings.</p>
      <dl className="space-y-3 rounded-sm border border-line p-4">
        <div><dt className="text-sm text-ink-soft">Email</dt><dd className="font-medium break-all select-all">{login.email}</dd></div>
        <div><dt className="text-sm text-ink-soft">Password</dt><dd className="font-mono text-lg break-all select-all">{login.password}</dd></div>
        <div><dt className="text-sm text-ink-soft">Sign-in page</dt><dd className="font-medium">/sign-in</dd></div>
      </dl>
      <Button className="w-full" onClick={onDone}>I have saved it</Button>
    </div>
  );
}

export function AddRestaurant() {
  const [open, setOpen] = useState(false);
  const [login, setLogin] = useState<Login | null>(null);
  const close = () => { setOpen(false); setLogin(null); };
  return (
    <>
      <Button onClick={() => setOpen(true)}><Plus /> Add a restaurant</Button>
      <Dialog open={open} onClose={close} title={login ? "Restaurant added" : "Add a restaurant"}>
        {login ? <LoginDetails login={login} onDone={close} /> : open && (
          <ServerForm action={createRestaurant} submit="Create restaurant and login" onDone={(data) => setLogin(data as Login)}>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Owner's name"><Input name="ownerName" autoComplete="off" required minLength={2} maxLength={60} /></Field>
              <Field label="Owner's email"><Input name="ownerEmail" type="email" autoComplete="off" required maxLength={120} /></Field>
            </div>
            <RestaurantFields />
          </ServerForm>
        )}
      </Dialog>
    </>
  );
}

export function NewPasswordButton({ id, name }: { id: string; name: string }) {
  const [login, setLogin] = useState<Login | null>(null);
  const [pending, start] = useTransition();
  const toast = useToast();
  return (
    <>
      <Button
        size="sm" variant="outline" disabled={pending} aria-label={`New password for ${name}`}
        onClick={() => {
          if (!window.confirm(`Make a new password for the owner of ${name}? The old one stops working.`)) return;
          start(async () => {
            const result = await resetOwnerPassword(id);
            if (result.ok) setLogin(result.data);
            else toast(result.error);
          });
        }}
      >
        New password
      </Button>
      <Dialog open={login !== null} onClose={() => setLogin(null)} title="New password">{login && <LoginDetails login={login} onDone={() => setLogin(null)} />}</Dialog>
    </>
  );
}
