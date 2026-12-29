import { CircleAlert } from "lucide-react";
import type { ComponentProps, ReactNode } from "react";
import { cn } from "@/lib/cn";

const control = "mt-1.5 w-full rounded-sm border border-line bg-white px-4 text-base font-normal";

export function Field({ label, hint, children, className }: { label: string; hint?: string; children: ReactNode; className?: string }) {
  return (
    <label className={cn("block text-sm font-medium", className)}>
      {label}
      {children}
      {hint && <span className="mt-1 block text-xs font-normal text-ink-soft">{hint}</span>}
    </label>
  );
}
export const Input = ({ className, ...props }: ComponentProps<"input">) => <input className={cn(control, "h-12", className)} {...props} />;
export const Textarea = ({ className, ...props }: ComponentProps<"textarea">) => <textarea className={cn(control, "py-3", className)} rows={3} {...props} />;
export const Select = ({ className, ...props }: ComponentProps<"select">) => <select className={cn(control, "h-12", className)} {...props} />;

export function FormError({ message }: { message: string | null }) {
  return message ? (
    <p role="alert" className="flex items-start gap-2 rounded-sm border border-accent-red bg-white px-4 py-3 text-sm font-medium">
      <CircleAlert className="mt-0.5 size-4 shrink-0 text-accent-red" aria-hidden="true" />{message}
    </p>
  ) : null;
}

export function EmptyState({ title, text, children }: { title: string; text: string; children?: ReactNode }) {
  return (
    <div className="rounded-md bg-white px-6 py-14 text-center border border-line">
      <h2 className="text-xl font-medium">{title}</h2>
      <p className="mx-auto mt-2 max-w-md text-ink-soft">{text}</p>
      {children && <div className="mt-6">{children}</div>}
    </div>
  );
}
