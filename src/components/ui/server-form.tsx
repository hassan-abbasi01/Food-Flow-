"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition, type FormEvent, type ReactNode } from "react";
import type { Result } from "@/server/run";
import { Button } from "./button";
import { FormError } from "./field";
import { useToast } from "./toast";

/** Sends its fields to a server action as one object. The server checks everything again. */
export function ServerForm({ action, children, submit, success, onDone, redirectTo, className = "space-y-4" }: {
  action: (values: Record<string, FormDataEntryValue>) => Promise<Result<unknown>>;
  children: ReactNode;
  submit: string;
  success?: string;
  onDone?: (data: unknown) => void;
  redirectTo?: string;
  className?: string;
}) {
  const [error, setError] = useState<string | null>(null);
  const [pending, start] = useTransition();
  const toast = useToast();
  const router = useRouter();

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const values = Object.fromEntries(new FormData(event.currentTarget));
    if ("lat" in values && !values.lat) return setError("Place the pin on the map.");
    start(async () => {
      const result = await action(values);
      setError(result.ok ? null : result.error);
      if (!result.ok) return;
      if (success) toast(success);
      onDone?.(result.data);
      if (redirectTo) router.push(redirectTo);
    });
  }

  return (
    <form onSubmit={onSubmit} className={className}>
      {children}
      <FormError message={error} />
      <Button type="submit" size="lg" disabled={pending} aria-busy={pending}>{submit}</Button>
    </form>
  );
}
