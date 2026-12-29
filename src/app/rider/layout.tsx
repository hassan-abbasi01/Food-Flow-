import { Bell } from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";
import { Logo } from "@/components/brand/logo";
import { RiderNav } from "@/components/rider/rider-nav";
import { countUnread } from "@/server/services/notifications";
import { requirePageRole } from "@/server/session";

export default async function RiderLayout({ children }: { children: ReactNode }) {
  const unread = await countUnread(await requirePageRole("/rider", "RIDER"));
  return (
    <div className="min-h-dvh pb-10">
      <header className="border-b border-line bg-white">
        <div className="mx-auto max-w-6xl px-4 pt-4 pb-4 sm:px-8">
          <div className="flex items-center justify-between">
            <Logo href="/rider" />
            <Link href="/notifications" aria-label={`Notifications, ${unread} unread`} className="relative grid size-11 place-items-center rounded-full hover:bg-ink/5"><Bell className="size-5" />{unread > 0 && <span className="absolute top-0.5 right-0.5 grid h-5 min-w-5 place-items-center rounded-sm bg-accent-blue-info px-1 text-xs font-medium text-white">{unread}</span>}</Link>
          </div>
          <RiderNav />
        </div>
      </header>
      <main className="mx-auto max-w-6xl px-4 pt-5 sm:px-8">{children}</main>
    </div>
  );
}
