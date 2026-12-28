import { ArrowUpRight, type LucideIcon } from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";
import { Logo } from "@/components/brand/logo";
import { DemoBadge } from "@/components/ui/badge";

export type ShellSection = { label: string; icon: LucideIcon; href?: string; module?: number };

/** Frame for the owner and admin panels. Sections without a page yet show their module number. */
export function DashboardShell({ panel, title, subtitle, sections, children }: {
  panel: string;
  title: string;
  subtitle: string;
  sections: ShellSection[];
  children: ReactNode;
}) {
  return (
    <div className="min-h-dvh lg:grid lg:grid-cols-[15rem_1fr]">
      <aside className="bg-char text-white lg:sticky lg:top-0 lg:flex lg:h-dvh lg:flex-col">
        <div className="flex items-center justify-between gap-4 px-4 pt-4 lg:block lg:px-6 lg:pt-7">
          <Logo inverted />
          <p className="text-sm text-white/65 lg:mt-1">{panel}</p>
        </div>
        <nav aria-label={panel} className="scrollbar-none overflow-x-auto p-3 lg:mt-5 lg:flex-1 lg:overflow-visible">
          <ul className="flex gap-1 lg:flex-col">
            {sections.map(({ label, icon: Icon, href, module }) => (
              <li key={label} className="shrink-0">
                {href ? (
                  <Link href={href} aria-current="page" className="flex h-11 items-center gap-3 rounded-xl bg-brand-600 px-4 text-sm font-semibold">
                    <Icon className="size-4.5" aria-hidden="true" />{label}
                  </Link>
                ) : (
                  <span className="flex h-11 items-center gap-3 px-4 text-sm text-white/60">
                    <Icon className="size-4.5" aria-hidden="true" />{label}
                    <span className="text-xs lg:ml-auto">Module {module}</span>
                  </span>
                )}
              </li>
            ))}
          </ul>
        </nav>
        <Link href="/" className="hidden items-center gap-2 px-7 py-6 text-sm text-white/65 hover:text-white lg:flex">Customer site <ArrowUpRight className="size-4" aria-hidden="true" /></Link>
      </aside>
      <main className="min-w-0 px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
        <header className="mb-6 flex flex-wrap items-start justify-between gap-3">
          <div>
            <h1 className="text-3xl font-extrabold tracking-tight">{title}</h1>
            <p className="mt-1 text-ink-soft">{subtitle}</p>
          </div>
          <DemoBadge>Sample data</DemoBadge>
        </header>
        {children}
      </main>
    </div>
  );
}
