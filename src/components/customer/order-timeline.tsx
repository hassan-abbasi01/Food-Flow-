import { Check } from "lucide-react";
import { cn } from "@/lib/cn";
import { orderSteps, statusLabel } from "@/lib/order-status";
import type { TrackedOrder } from "@/lib/types";

export function OrderTimeline({ order }: { order: TrackedOrder }) {
  const current = orderSteps.indexOf(order.status);
  return (
    <ol className="grid gap-0 md:grid-cols-7">
      {orderSteps.map((step, i) => {
        const done = i <= current;
        const time = order.history.find((entry) => entry.status === step)?.at;
        return (
          <li key={step} aria-current={i === current ? "step" : undefined} className="relative flex gap-4 pb-6 last:pb-0 md:flex-col md:items-center md:gap-2 md:pb-0 md:text-center">
            {i > 0 && (
              <span className={cn("absolute bottom-full left-4 h-6 w-0.5 -translate-x-1/2 md:top-4 md:right-1/2 md:bottom-auto md:left-auto md:h-0.5 md:w-full md:translate-x-0", done ? "bg-good" : "bg-line")} />
            )}
            <span className={cn("relative z-10 grid size-8 shrink-0 place-items-center rounded-full", done ? "bg-good text-white" : "border-2 border-line bg-white", i === current && "ring-4 ring-good-soft")}>
              {done && <Check className="size-4" strokeWidth={3} aria-hidden="true" />}
            </span>
            <span className="pt-1 md:pt-0">
              <span className={cn("block text-sm font-bold", !done && "text-ink-soft")}>{statusLabel[step]}</span>
              <span className="text-xs text-ink-soft">{time ?? "Not yet"}</span>
            </span>
          </li>
        );
      })}
    </ol>
  );
}
