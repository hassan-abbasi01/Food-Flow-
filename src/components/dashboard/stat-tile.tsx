import type { ReactNode } from "react";

export function StatTile({ label, value, note, icon }: { label: string; value: string; note?: string; icon: ReactNode }) {
  return (
    <div className="flex items-start justify-between gap-3 rounded-2xl bg-white p-5 shadow-card">
      <div className="min-w-0">
        <p className="text-sm text-ink-soft">{label}</p>
        <p className="mt-1 text-2xl font-bold">{value}</p>
        {note && <p className="mt-1 text-xs text-ink-soft">{note}</p>}
      </div>
      <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-brand-50 text-brand-600 [&_svg]:size-5">{icon}</span>
    </div>
  );
}
