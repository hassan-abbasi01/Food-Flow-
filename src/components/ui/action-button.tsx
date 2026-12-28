"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition, type ComponentProps } from "react";
import type { Result } from "@/server/run";
import { Button } from "./button";
import { Dialog } from "./dialog";
import { Field, FormError, Textarea } from "./field";
import { useToast } from "./toast";

type ButtonProps = Omit<ComponentProps<typeof Button>, "onClick" | "action">;

/** Runs a server action. It shows the real result, and never says "done" before the server does. */
export function ActionButton({ action, success, confirm, disabled, ...props }: ButtonProps & { action: () => Promise<Result<unknown>>; success?: string; confirm?: string }) {
  const [pending, start] = useTransition();
  const toast = useToast();
  const router = useRouter();
  return (
    <Button
      {...props}
      disabled={pending || disabled}
      aria-busy={pending}
      onClick={() => {
        if (confirm && !window.confirm(confirm)) return;
        start(async () => {
          const result = await action();
          if (!result.ok) {
            toast(result.error);
            router.refresh();
          } else if (success) toast(success);
        });
      }}
    />
  );
}

/** For actions that need a written reason, such as rejecting an order. */
export function ReasonButton({ action, title, submit, ...props }: ButtonProps & { action: (reason: string) => Promise<Result<unknown>>; title: string; submit: string }) {
  const [open, setOpen] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pending, start] = useTransition();
  return (
    <>
      <Button {...props} onClick={() => setOpen(true)} />
      <Dialog open={open} onClose={() => setOpen(false)} title={title}>
        <form
          className="space-y-4"
          action={(form) => start(async () => {
            const result = await action(String(form.get("reason")));
            if (result.ok) setOpen(false);
            setError(result.ok ? null : result.error);
          })}
        >
          <Field label="Reason"><Textarea name="reason" required minLength={3} maxLength={200} /></Field>
          <FormError message={error} />
          <Button type="submit" className="w-full" disabled={pending}>{submit}</Button>
        </form>
      </Dialog>
    </>
  );
}
