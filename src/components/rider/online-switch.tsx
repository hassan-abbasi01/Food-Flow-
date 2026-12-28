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
      className={cn("mb-4 flex w-full items-center justify-between rounded-3xl px-6 py-5 text-left text-white transition-colors disabled:opacity-70", online ? "bg-good" : "bg-char-soft")}
    >
      <span><span className="block font-display text-2xl font-bold">{online ? "You are online" : "You are offline"}</span><span className="text-sm text-white/85">{online ? "Tap to stop getting orders" : "Tap to start getting orders"}</span></span>
      <span className="flex h-9 w-16 shrink-0 items-center rounded-full bg-black/25 p-1"><span className={cn("size-7 rounded-full bg-white transition-transform", online && "translate-x-7")} /></span>
    </button>
  );
}
