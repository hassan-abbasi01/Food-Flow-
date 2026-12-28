import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

/** Wide tables scroll inside their own box, so the page never scrolls sideways. */
export function DataTable({ label, columns, rows, empty }: { label: string; columns: { name: string; right?: boolean }[]; rows: { key: string; cells: ReactNode[] }[]; empty: string }) {
  if (rows.length === 0) return <p className="py-8 text-center text-ink-soft">{empty}</p>;
  return (
    <div className="overflow-x-auto" tabIndex={0} role="region" aria-label={label}>
      <table className="w-full min-w-[44rem] text-sm">
        <thead className="text-left text-ink-soft">
          <tr className="border-b border-line">{columns.map((c) => <th key={c.name} className={cn("py-3 pr-5 font-medium", c.right && "text-right")}>{c.name}</th>)}</tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.key} className="border-b border-line last:border-0">
              {row.cells.map((cell, i) => <td key={columns[i].name} className={cn("py-3.5 pr-5 align-top", columns[i].right && "text-right tabular-nums")}>{cell}</td>)}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
