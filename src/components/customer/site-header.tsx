"use client";

import { Bell, Menu, Search, ShoppingCart, UserRound } from "lucide-react";
import Form from "next/form";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { Logo } from "@/components/brand/logo";
import { ButtonLink } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { cn } from "@/lib/cn";
import { useCart } from "./cart-provider";

const iconButton = "relative grid size-11 place-items-center rounded-full transition hover:bg-ink/5 [&_svg]:size-5";
const Count = ({ value }: { value: number }) =>
  value > 0 ? <span className="absolute top-0.5 right-0.5 grid h-5 min-w-5 place-items-center rounded-sm bg-accent-blue-info px-1 text-xs font-medium text-white">{value > 99 ? "99+" : value}</span> : null;

export function SiteHeader({ user, unread }: { user: { name: string; panel: string | null } | null; unread: number }) {
  const pathname = usePathname();
  const { totals } = useCart();
  const [menuOpen, setMenuOpen] = useState(false);
  const links = [
    { href: "/", label: "Home" },
    { href: "/restaurants", label: "Restaurants" },
    { href: "/restaurants?free=1", label: "Free delivery" },
    user?.panel ? { href: user.panel, label: "My panel" } : { href: "/orders", label: "My orders" },
  ];

  return (
    <header className="sticky top-0 z-40 border-b border-line bg-white">
      <div className="mx-auto flex h-16 max-w-page items-center gap-4 px-4 sm:px-8">
        <Logo />
        <nav aria-label="Main" className="ml-6 hidden gap-1 lg:flex">
          {links.map(({ href, label }) => (
            <Link key={href} href={href} aria-current={pathname === href ? "page" : undefined} className={cn("rounded-sm px-3 py-2 text-sm font-medium underline-offset-8 transition hover:underline", pathname === href && "underline decoration-2")}>{label}</Link>
          ))}
        </nav>
        <Form action="/restaurants" role="search" className="relative ml-auto hidden w-64 md:block">
          <Search className="absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-ink-soft" />
          <input name="q" type="search" aria-label="Search restaurants" placeholder="Search restaurants" className="h-11 w-full rounded-sm border border-line bg-white pr-4 pl-10 text-sm" />
        </Form>
        <div className="ml-auto flex items-center md:ml-0">
          <Link href="/cart" className={iconButton} aria-label={`Cart, ${totals.itemCount} items`}><ShoppingCart /><Count value={totals.itemCount} /></Link>
          {user && (
            <>
              <Link href="/notifications" className={iconButton} aria-label={`Notifications, ${unread} unread`}><Bell /><Count value={unread} /></Link>
              <Link href="/account" className={cn(iconButton, "hidden sm:grid")} aria-label={`Account of ${user.name}`}><UserRound /></Link>
            </>
          )}
          {!user && <ButtonLink href="/sign-in" size="sm" className="ml-2">Sign in</ButtonLink>}
          <button type="button" className={cn(iconButton, "lg:hidden")} aria-label="Open menu" onClick={() => setMenuOpen(true)}><Menu /></button>
        </div>
      </div>
      <Dialog open={menuOpen} onClose={() => setMenuOpen(false)} title="Menu" sheet>
        <nav aria-label="Mobile" className="grid">
          {[...links, user ? { href: "/account", label: "Account" } : { href: "/sign-in", label: "Sign in" }].map(({ href, label }) => (
            <Link key={href} href={href} onClick={() => setMenuOpen(false)} className="border-b border-line py-4 text-xl font-medium">{label}</Link>
          ))}
        </nav>
      </Dialog>
    </header>
  );
}
