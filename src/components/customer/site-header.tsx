"use client";

import { Menu, Search, ShoppingCart, UserRound } from "lucide-react";
import Form from "next/form";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { Logo } from "@/components/brand/logo";
import { Dialog } from "@/components/ui/dialog";
import { useToast } from "@/components/ui/toast";
import { cn } from "@/lib/cn";
import { useCart } from "./cart-provider";

const links = [
  { href: "/", label: "Home" },
  { href: "/restaurants", label: "Restaurants" },
  { href: "/restaurants?free=1", label: "Free delivery" },
  { href: "/orders/FF12345", label: "Track order" },
];

const iconButton = "relative grid size-11 place-items-center rounded-full transition hover:bg-ink/5 [&_svg]:size-5";

export function SiteHeader() {
  const pathname = usePathname();
  const { totals } = useCart();
  const toast = useToast();
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 border-b border-line bg-white/95 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-7xl items-center gap-4 px-4 sm:px-6">
        <Logo />
        <nav aria-label="Main" className="ml-6 hidden gap-1 lg:flex">
          {links.map(({ href, label }) => (
            <Link
              key={href}
              href={href}
              aria-current={pathname === href ? "page" : undefined}
              className={cn("rounded-lg px-3 py-2 text-sm font-semibold transition hover:text-brand-600", pathname === href && "text-brand-600")}
            >
              {label}
            </Link>
          ))}
        </nav>
        <Form action="/restaurants" role="search" className="relative ml-auto hidden w-64 md:block">
          <Search className="absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-ink-soft" />
          <input name="q" type="search" aria-label="Search restaurants" placeholder="Search restaurants" className="h-11 w-full rounded-full border border-line bg-paper pr-4 pl-10 text-sm" />
        </Form>
        <div className="ml-auto flex items-center md:ml-0">
          <Link href="/cart" className={iconButton} aria-label={`Cart, ${totals.itemCount} items`}>
            <ShoppingCart />
            {totals.itemCount > 0 && (
              <span className="absolute top-0.5 right-0.5 grid h-5 min-w-5 place-items-center rounded-full bg-brand-600 px-1 text-xs font-bold text-white">{totals.itemCount}</span>
            )}
          </Link>
          <button type="button" className={cn(iconButton, "hidden sm:grid")} aria-label="Account" onClick={() => toast("Sign in arrives in Module 5.")}>
            <UserRound />
          </button>
          <button type="button" className={cn(iconButton, "lg:hidden")} aria-label="Open menu" onClick={() => setMenuOpen(true)}>
            <Menu />
          </button>
        </div>
      </div>
      <Dialog open={menuOpen} onClose={() => setMenuOpen(false)} title="Menu" sheet>
        <nav aria-label="Mobile" className="grid">
          {links.map(({ href, label }) => (
            <Link key={href} href={href} onClick={() => setMenuOpen(false)} className="border-b border-line py-4 text-lg font-semibold">
              {label}
            </Link>
          ))}
        </nav>
      </Dialog>
    </header>
  );
}
