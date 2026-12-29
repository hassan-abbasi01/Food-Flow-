import Image from "next/image";
import { redirect } from "next/navigation";
import { getUser, homeFor } from "@/server/session";
import { AuthForm } from "./auth-form";

/** Only addresses on this site are allowed, so a bad link cannot send people elsewhere after sign-in. */
function safeNext(next: string | string[] | undefined) {
  return typeof next === "string" && /^\/(?![/\\])[^\\\s]*$/.test(next) ? next : "/account/home";
}

export async function AuthPage({ mode, searchParams }: { mode: "sign-in" | "sign-up"; searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const user = await getUser();
  if (user) redirect(homeFor[user.role]);
  return (
    <div className="mx-auto mt-10 grid max-w-5xl overflow-hidden rounded-md bg-white border border-line md:grid-cols-2 lg:mt-14">
      <div className="p-6 sm:p-12">
        <h1 className="text-3xl font-semibold sm:text-4xl">{mode === "sign-in" ? "Welcome back" : "Create your account"}</h1>
        <p className="mt-2 text-ink-soft">{mode === "sign-in" ? "Sign in to order, ride or run your kitchen." : "Order food and follow it to your door."}</p>
        <AuthForm mode={mode} next={safeNext((await searchParams).next)} />
      </div>
      <div className="relative hidden bg-ink md:block"><Image src="/images/burger-zinger.jpg" alt="" fill sizes="512px" className="object-cover" /></div>
    </div>
  );
}
