import { Bell } from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";
import { SignOutButton } from "@/components/account/sign-out-button";
import { Logo } from "@/components/brand/logo";
import { countUnread } from "@/server/services/notifications";
import type { Actor } from "@/server/session";
import { PanelNav, type PanelName } from "./panel-nav";

/** Frame for the owner and admin panels. */
export async function DashboardShell({ panel, user, children }: { panel: PanelName; user: Actor & { name: string }; children: ReactNode }) {
  const unread = await countUnread(user);
  const bell = (
    <Link href="/notifications" className="flex h-11 items-center gap-3 rounded-xl px-4 text-sm font-semibold text-white/75 hover:bg-white/10 hover:text-white">
      <Bell className="size-4.5" aria-hidden="true" /><span className="max-lg:sr-only">Notifications</span>
      {unread > 0 && <span className="grid h-5 min-w-5 place-items-center rounded-full bg-brand-600 px-1 text-xs text-white">{unread}</span>}
    </Link>
  );
  return (
    <div className="min-h-dvh lg:grid lg:grid-cols-[15rem_1fr]">
      <aside className="bg-char text-white lg:sticky lg:top-0 lg:flex lg:h-dvh lg:flex-col">
        <div className="flex items-center justify-between gap-4 px-4 pt-3 lg:block lg:px-6 lg:pt-7">
          <Logo inverted />
          <p className="mt-1 hidden text-sm text-white/65 lg:block">{panel === "admin" ? "Super admin" : "Restaurant owner"}</p>
          <div className="lg:hidden">{bell}</div>
        </div>
        <nav aria-label={`${panel} panel`} className="scrollbar-none overflow-x-auto p-3 lg:mt-5 lg:flex-1 lg:overflow-visible"><PanelNav panel={panel} /></nav>
        <div className="hidden p-3 lg:block">
          {bell}
          <p className="truncate px-4 pt-4 pb-2 text-sm text-white/65">{user.name}</p>
          <SignOutButton variant="ghost" className="w-full justify-start px-4 text-white/75 hover:bg-white/10 hover:text-white" />
        </div>
      </aside>
      <main className="min-w-0 px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
        {children}
        <SignOutButton className="mt-10 w-full lg:hidden" />
      </main>
    </div>
  );
}

export function PageTitle({ title, text, children }: { title: string; text?: string; children?: ReactNode }) {
  return (
    <header className="mb-6 flex flex-wrap items-start justify-between gap-3">
      <div><h1 className="text-3xl font-extrabold tracking-tight">{title}</h1>{text && <p className="mt-1 text-ink-soft">{text}</p>}</div>
      {children}
    </header>
  );
}
export const panelCard = "min-w-0 rounded-2xl bg-white p-5 shadow-card sm:p-6";
