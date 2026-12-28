import type { ReactNode } from "react";
import { cn } from "@/lib/cn";
import { statusLabel, statusTone } from "@/lib/order-status";
import type { OrderStatus } from "@/lib/types";

const tones = {
  good: "bg-good-soft text-good",
  warn: "bg-warn-soft text-warn",
  bad: "bg-brand-50 text-brand-700",
  neutral: "bg-ink/6 text-ink-soft",
};

export function Badge({ tone = "neutral", className, children }: { tone?: keyof typeof tones; className?: string; children: ReactNode }) {
  return (
    <span className={cn("inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold whitespace-nowrap", tones[tone], className)}>
      {children}
    </span>
  );
}

export function StatusBadge({ status }: { status: OrderStatus }) {
  return (
    <Badge tone={statusTone(status)}>
      <span className="size-1.5 rounded-full bg-current" />
      {statusLabel[status]}
    </Badge>
  );
}

/** Shown wherever the data or movement is not real yet. */
export function DemoBadge({ children = "Demo mode" }: { children?: ReactNode }) {
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full bg-ink px-2.5 py-1 text-xs font-semibold whitespace-nowrap text-white">
      <span className="size-1.5 rounded-full bg-amber-400" />
      {children}
    </span>
  );
}
