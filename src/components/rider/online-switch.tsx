"use client";

import { useTransition } from "react";
import { useToast } from "@/components/ui/toast";
import { cn } from "@/lib/cn";
import { setOnline } from "@/server/actions";

export function OnlineSwitch({ online }: { online: boolean }) {
  const [pending, start] = useTransition();
  const toast = useToast();
  return (
    <button
      type="button"
      role="switch"
      aria-checked={online}
      disabled={pending}
      onClick={() => start(async () => {
        const result = await setOnline(!online);
        if (!result.ok) toast(result.error);
      })}
      className="mb-4 flex w-full items-center justify-between rounded-md border border-line bg-white px-6 py-5 text-left transition hover:border-ink disabled:opacity-70"
    >
      <span><span className="block text-2xl font-medium">{online ? "You are online" : "You are offline"}</span><span className="text-sm text-ink-soft">{online ? "Tap to stop getting orders" : "Tap to start getting orders"}</span></span>
      <span className={cn("flex h-9 w-16 shrink-0 items-center rounded-sm p-1 transition-colors", online ? "bg-accent-green" : "bg-mute")}><span className={cn("size-7 rounded-xs transition-transform", online ? "translate-x-7 bg-ink" : "bg-white")} /></span>
    </button>
  );
}
