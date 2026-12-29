import Link from "next/link";
import type { ComponentProps } from "react";
import { cn } from "@/lib/cn";

const variants = {
  primary: "bg-ink text-white hover:bg-ink-strong",
  outline: "border border-line bg-white text-ink hover:border-ink",
  ghost: "text-ink hover:bg-ink/5",
  danger: "border border-accent-red bg-white text-ink hover:bg-accent-red/5",
};
const sizes = {
  sm: "h-9 px-3 text-sm",
  md: "h-11 px-5 text-base",
  lg: "h-12.5 px-5 text-base",
};

type Style = { variant?: keyof typeof variants; size?: keyof typeof sizes };

function buttonClass({ variant = "primary", size = "md" }: Style, className?: string) {
  return cn(
    "inline-flex shrink-0 items-center justify-center gap-2 rounded-sm font-medium whitespace-nowrap transition active:scale-[0.98] disabled:pointer-events-none disabled:opacity-50 [&_svg]:size-4",
    variants[variant],
    sizes[size],
    className,
  );
}

export function Button({ variant, size, className, type = "button", ...props }: ComponentProps<"button"> & Style) {
  return <button type={type} className={buttonClass({ variant, size }, className)} {...props} />;
}

export function ButtonLink({ variant, size, className, ...props }: ComponentProps<typeof Link> & Style) {
  return <Link className={buttonClass({ variant, size }, className)} {...props} />;
}
