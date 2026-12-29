"use client";

import { Banknote, Bike, ChartNoAxesColumn, ClipboardList, LayoutDashboard, Mail, Settings, Store, Users, UtensilsCrossed } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/cn";

const panels = {
  owner: [
    { href: "/owner", label: "Kitchen", icon: LayoutDashboard },
    { href: "/owner/menu", label: "Menu", icon: UtensilsCrossed },
    { href: "/owner/orders", label: "Orders", icon: ClipboardList },
    { href: "/owner/analytics", label: "Analytics", icon: ChartNoAxesColumn },
    { href: "/owner/settings", label: "Settings", icon: Settings },
  ],
  admin: [
    { href: "/admin", label: "Dashboard", icon: LayoutDashboard },
    { href: "/admin/orders", label: "Orders", icon: ClipboardList },
    { href: "/admin/restaurants", label: "Restaurants", icon: Store },
    { href: "/admin/riders", label: "Riders", icon: Bike },
    { href: "/admin/users", label: "Users", icon: Users },
    { href: "/admin/payments", label: "Payments", icon: Banknote },
    { href: "/admin/emails", label: "Emails", icon: Mail },
    { href: "/admin/reports", label: "Reports", icon: ChartNoAxesColumn },
    { href: "/admin/settings", label: "Settings", icon: Settings },
  ],
};
export type PanelName = keyof typeof panels;

export function PanelNav({ panel }: { panel: PanelName }) {
  const pathname = usePathname();
  return (
    <ul className="flex gap-1 lg:flex-col">
      {panels[panel].map(({ href, label, icon: Icon }) => {
        const current = pathname === href;
        return (
          <li key={href} className="shrink-0">
            <Link href={href} aria-current={current ? "page" : undefined} className={cn("flex h-11 items-center gap-3 rounded-sm px-4 text-sm font-medium transition", current ? "bg-ink/5 text-ink" : "text-ink-soft hover:bg-ink/5 hover:text-ink")}>
              <Icon className="size-4.5" aria-hidden="true" />{label}
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
