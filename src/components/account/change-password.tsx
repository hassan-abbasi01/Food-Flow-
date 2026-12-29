"use client";

import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { Field, FormError, Input } from "@/components/ui/field";
import { useToast } from "@/components/ui/toast";
import { authClient } from "@/lib/auth-client";

export function ChangePassword() {
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);
  const toast = useToast();

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const values = new FormData(form);
    // Spaces around a password are removed at sign-in too, so both places must agree.
    const [currentPassword, newPassword] = ["currentPassword", "newPassword"].map((key) => String(values.get(key) ?? "").trim());
    setPending(true);
    const { error: problem } = await authClient.changePassword({ currentPassword, newPassword, revokeOtherSessions: true });
    setPending(false);
    setError(problem ? (problem.status === 429 ? "Too many tries. Please wait a minute." : (problem.message ?? "Something went wrong. Please try again.")) : null);
    if (problem) return;
    form.reset();
    toast("Password changed");
  }

  return (
    <form onSubmit={onSubmit} method="post" className="max-w-md space-y-4">
      <Field label="Current password"><Input name="currentPassword" type="password" autoComplete="current-password" required maxLength={128} /></Field>
      <Field label="New password" hint="8 characters or more. Other devices are signed out."><Input name="newPassword" type="password" autoComplete="new-password" required minLength={8} maxLength={128} /></Field>
      <FormError message={error} />
      <Button type="submit" size="lg" disabled={pending} aria-busy={pending}>Change password</Button>
    </form>
  );
}
