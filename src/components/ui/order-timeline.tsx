import { Check, X } from "lucide-react";
import { cn } from "@/lib/cn";
import { formatTime } from "@/lib/format";
import { orderSteps, statusLabel } from "@/lib/order-status";
import type { OrderStatus } from "@/lib/types";

export function OrderTimeline({ status, history }: { status: OrderStatus; history: { status: OrderStatus; createdAt: Date }[] }) {
  // A stopped order shows the steps it reached, then how it ended.
  const stopped = !orderSteps.includes(status);
  const steps = stopped ? [...orderSteps.filter((step) => history.some((h) => h.status === step)), status] : orderSteps;
  const current = steps.indexOf(status);
  return (
    <ol className="grid md:grid-flow-col md:auto-cols-fr">
      {steps.map((step, i) => {
        const done = i <= current;
        const bad = stopped && i === current;
        const at = history.find((entry) => entry.status === step)?.createdAt;
        return (
          <li key={step} aria-current={i === current ? "step" : undefined} className="relative flex gap-4 pb-6 last:pb-0 md:flex-col md:items-center md:gap-2 md:pb-0 md:text-center">
            {i > 0 && <span className={cn("absolute bottom-full left-4 h-6 w-0.5 -translate-x-1/2 md:top-4 md:right-1/2 md:bottom-auto md:left-auto md:h-0.5 md:w-full md:translate-x-0", done ? "bg-accent-green" : "bg-line")} />}
            <span className={cn("relative z-10 grid size-8 shrink-0 place-items-center rounded-full", bad ? "bg-accent-red text-white" : done ? "bg-accent-green text-ink" : "border-2 border-line bg-white", i === current && !bad && "ring-4 ring-accent-green/25")}>
              {bad ? <X className="size-4" strokeWidth={3} aria-hidden="true" /> : done && <Check className="size-4" strokeWidth={3} aria-hidden="true" />}
            </span>
            <span className="pt-1 md:pt-0">
              <span className={cn("block text-sm font-medium", !done && "text-ink-soft")}>{statusLabel[step]}</span>
              <span className="text-xs text-ink-soft">{at ? formatTime(at) : "Not yet"}</span>
            </span>
          </li>
        );
      })}
    </ol>
  );
}
