"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/cn";

const links = [{ href: "/rider", label: "Deliveries" }, { href: "/rider/history", label: "Earnings" }, { href: "/rider/profile", label: "Profile" }];

export function RiderNav() {
  const pathname = usePathname();
  return (
    <nav aria-label="Rider panel" className="mt-5 flex gap-1">
      {links.map(({ href, label }) => <Link key={href} href={href} aria-current={pathname === href ? "page" : undefined} className={cn("flex h-11 items-center rounded-sm px-4 text-sm font-medium", pathname === href ? "bg-ink/5 text-ink" : "text-ink-soft hover:bg-ink/5")}>{label}</Link>)}
    </nav>
  );
}
