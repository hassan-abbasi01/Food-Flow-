import type { Metadata } from "next";
import { AddressList } from "@/components/account/address-list";
import { SignOutButton } from "@/components/account/sign-out-button";
import { ButtonLink } from "@/components/ui/button";
import { listAddresses } from "@/server/services/account";
import { homeFor, requirePageRole } from "@/server/session";

export const metadata: Metadata = { title: "Account" };

export default async function AccountPage() {
  const user = await requirePageRole("/account");
  const card = "rounded-3xl bg-white p-5 shadow-card sm:p-6";
  return (
    <div className="mx-auto max-w-3xl space-y-6 px-4 pt-10 sm:px-6">
      <h1 className="text-4xl font-extrabold tracking-tight">Account</h1>
      <section className={`${card} flex flex-wrap items-center justify-between gap-4`}>
        <div><p className="text-lg font-bold">{user.name}</p><p className="text-ink-soft">{user.email}</p></div>
        <div className="flex gap-2">
          {user.role !== "CUSTOMER" && <ButtonLink href={homeFor[user.role]}>Open my panel</ButtonLink>}
          <SignOutButton />
        </div>
      </section>
      {user.role === "CUSTOMER" && (
        <>
          <section className={card}><h2 className="text-xl font-bold">Saved addresses</h2><AddressList addresses={await listAddresses(user)} /></section>
          <section className={`${card} flex flex-wrap items-center justify-between gap-4`}>
            <div><h2 className="text-xl font-bold">Work with us</h2><p className="text-ink-soft">Deliver food or add your restaurant.</p></div>
            <ButtonLink href="/partner" variant="outline">See how</ButtonLink>
          </section>
        </>
      )}
    </div>
  );
}
