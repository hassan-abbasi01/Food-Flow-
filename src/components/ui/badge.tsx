import type { ReactNode } from "react";
import { cn } from "@/lib/cn";
import { statusLabel, statusTone } from "@/lib/order-status";
import type { OrderStatus } from "@/lib/types";

/** The dot carries the colour, so the label stays easy to read. */
const tones = {
  good: "bg-accent-green",
  warn: "bg-accent-yellow",
  bad: "bg-accent-red",
  neutral: "bg-mute",
};

export function Badge({ tone = "neutral", className, children }: { tone?: keyof typeof tones; className?: string; children: ReactNode }) {
  return (
    <span className={cn("inline-flex items-center gap-1.5 rounded-sm border border-line bg-white px-2 py-1 text-caption whitespace-nowrap text-ink", className)}>
      <span className={cn("size-1.5 rounded-full", tones[tone])} />
      {children}
    </span>
  );
}

export function StatusBadge({ status }: { status: OrderStatus }) {
  return (
    <Badge tone={statusTone(status)}>{statusLabel[status]}</Badge>
  );
}
