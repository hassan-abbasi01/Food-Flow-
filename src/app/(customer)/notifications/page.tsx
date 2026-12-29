import type { Metadata } from "next";
import Link from "next/link";
import { ActionButton } from "@/components/ui/action-button";
import { AutoRefresh } from "@/components/ui/auto-refresh";
import { EmptyState } from "@/components/ui/field";
import { cn } from "@/lib/cn";
import { minutesAgo } from "@/lib/format";
import { readNotifications } from "@/server/actions";
import { listNotifications } from "@/server/services/notifications";
import { requirePageRole } from "@/server/session";

export const metadata: Metadata = { title: "Notifications" };

export default async function NotificationsPage() {
  const list = await listNotifications(await requirePageRole("/notifications"));
  return (
    <div className="mx-auto max-w-3xl px-4 pt-10 sm:px-8">
      <AutoRefresh seconds={15} />
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-3xl font-semibold sm:text-4xl">Notifications</h1>
        {list.some((n) => !n.readAt) && <ActionButton variant="outline" size="sm" action={readNotifications}>Mark all as read</ActionButton>}
      </div>
      {list.length === 0 && <EmptyState title="Nothing new" text="Order updates and messages will show here." />}
      <ul className="space-y-2">
        {list.map((n) => (
          <li key={n.id}>
            <Link href={n.href} className={cn("block rounded-md border border-line bg-white p-4 transition hover:shadow-lift", n.readAt ? "text-ink-soft" : "text-ink")}>
              <span className="flex items-baseline justify-between gap-3"><span className="font-medium">{n.title}{!n.readAt && <span className="ml-2 inline-block size-2 rounded-full bg-accent-blue-info"><span className="sr-only">Unread</span></span>}</span><span className="text-xs whitespace-nowrap text-ink-soft">{minutesAgo(n.createdAt)}</span></span>
              <span className="text-sm text-ink-soft">{n.body}</span>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
