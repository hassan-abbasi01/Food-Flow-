import Link from "next/link";
import { cn } from "@/lib/cn";

/** Original mark: a scooter whose delivery box is a steaming food dome. */
export function LogoMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 48 40" fill="none" className={className} aria-hidden="true">
      <path d="M1 16h7M3 22h6M0 28h6" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" opacity=".55" />
      <path d="M11 17a7.5 7.5 0 0 1 15 0z" fill="currentColor" />
      <path d="M18.500 9.500V7" stroke="currentColor" strokeWidth="2.400" strokeLinecap="round" />
      <path d="M10 20h17.500l3 7h3.200L31 11.500h-3.500" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M10 22h15.500l3 7.500H9.500A5 5 0 0 1 10 22z" fill="currentColor" />
      <path d="M32 17l5.500 12.500" stroke="currentColor" strokeWidth="3.400" strokeLinecap="round" />
      <circle cx="16" cy="32.500" r="4.500" fill="#fff" stroke="currentColor" strokeWidth="3" />
      <circle cx="39" cy="32.500" r="4.500" fill="#fff" stroke="currentColor" strokeWidth="3" />
    </svg>
  );
}

export function Logo({ inverted = false, href = "/" }: { inverted?: boolean; href?: string }) {
  return (
    <Link href={href} className="flex shrink-0 items-center gap-2" aria-label="FoodFlow AI home">
      <LogoMark className={cn("h-8 w-auto", inverted ? "text-white" : "text-brand-600")} />
      <span className={cn("font-display text-xl font-extrabold tracking-tight", inverted ? "text-white" : "text-brand-600")}>
        FoodFlow <span className={inverted ? "text-white/70" : "text-ink"}>AI</span>
      </span>
    </Link>
  );
}
