"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { Field, FormError, Input } from "@/components/ui/field";
import { authClient } from "@/lib/auth-client";

export function AuthForm({ mode, next }: { mode: "sign-in" | "sign-up"; next: string }) {
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);
  const signUp = mode === "sign-up";

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const [name, email, password] = ["name", "email", "password"].map((key) => String(form.get(key) ?? "").trim());
    setPending(true);
    const { error: problem } = signUp ? await authClient.signUp.email({ name, email, password }) : await authClient.signIn.email({ email, password });
    if (problem) {
      setPending(false);
      setError(problem.status === 429 ? "Too many tries. Please wait a minute." : (problem.message ?? "Something went wrong. Please try again."));
      return;
    }
    // A full load, so every part of the page knows who is signed in.
    window.location.assign(next);
  }

  return (
    <form onSubmit={onSubmit} method="post" className="mt-8 space-y-4">
      {signUp && <Field label="Full name"><Input name="name" autoComplete="name" required minLength={2} maxLength={60} /></Field>}
      <Field label="Email"><Input name="email" type="email" autoComplete="email" required /></Field>
      <Field label="Password" hint={signUp ? "8 characters or more" : undefined}>
        <Input name="password" type="password" autoComplete={signUp ? "new-password" : "current-password"} required minLength={8} maxLength={128} />
      </Field>
      <FormError message={error} />
      <Button type="submit" size="lg" className="w-full" disabled={pending}>{signUp ? "Create account" : "Sign in"}</Button>
      <p className="text-center text-sm text-ink-soft">
        {signUp ? "Already have an account? " : "New to FoodFlow? "}
        <Link className="font-medium text-accent-blue-deep hover:underline" href={`/${signUp ? "sign-in" : "sign-up"}?next=${encodeURIComponent(next)}`}>{signUp ? "Sign in" : "Create an account"}</Link>
      </p>
    </form>
  );
}
