"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/cn";

const links = [{ href: "/rider", label: "Deliveries" }, { href: "/rider/history", label: "Earnings" }, { href: "/rider/profile", label: "Profile" }];

export function RiderNav() {
  const pathname = usePathname();
  return (
    <nav aria-label="Rider panel" className="mt-5 flex gap-1">
      {links.map(({ href, label }) => <Link key={href} href={href} aria-current={pathname === href ? "page" : undefined} className={cn("flex h-11 items-center rounded-xl px-4 text-sm font-semibold", pathname === href ? "bg-brand-600" : "text-white/75 hover:bg-white/10")}>{label}</Link>)}
    </nav>
  );
}
