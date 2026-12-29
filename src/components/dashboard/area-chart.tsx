"use client";

import { useState, type KeyboardEvent, type PointerEvent } from "react";
import { formatCompact, formatMoney } from "@/lib/money";

type Point = { label: string; value: number };

/** Rounds the top of the axis up to a clean number. */
function niceMax(value: number) {
  if (value <= 4) return 4;
  const step = Math.max(2, 10 ** Math.floor(Math.log10(value)));
  return Math.ceil((value * 1.05) / step) * step;
}

export function AreaChart({ title, points, money = false }: { title: string; points: Point[]; money?: boolean }) {
  const [active, setActive] = useState<number | null>(null);
  const max = niceMax(Math.max(...points.map((p) => p.value)));
  const x = (i: number) => (i / (points.length - 1)) * 100;
  const y = (value: number) => 100 - (value / max) * 100;
  const format = (value: number) => (money ? formatMoney(value) : value.toLocaleString("en-PK"));
  const line = points.map((p, i) => `${x(i)},${y(p.value)}`).join(" ");
  const last = points.length - 1;
  const shown = active ?? last;

  function onMove(event: PointerEvent<HTMLDivElement>) {
    const box = event.currentTarget.getBoundingClientRect();
    const ratio = (event.clientX - box.left) / box.width;
    setActive(Math.min(last, Math.max(0, Math.round(ratio * last))));
  }

  function onKeyDown(event: KeyboardEvent) {
    const move = { ArrowLeft: -1, ArrowRight: 1 }[event.key];
    if (!move) return;
    event.preventDefault();
    setActive(Math.min(last, Math.max(0, shown + move)));
  }

  return (
    <figure>
      <div className="flex h-56 gap-3">
        <div className="relative w-9 text-right text-xs text-ink-soft tabular-nums" aria-hidden="true">
          {[1, 0.5, 0].map((t) => (
            <span key={t} className="absolute right-0 -translate-y-1/2" style={{ top: `${100 - t * 100}%` }}>{formatCompact(max * t)}</span>
          ))}
        </div>
        <div
          className="relative mr-3 flex-1 touch-pan-y"
          tabIndex={0}
          role="group"
          aria-label={`${title}. Use the left and right arrow keys to read each value.`}
          onPointerMove={onMove}
          onPointerLeave={() => setActive(null)}
          onFocus={() => setActive(last)}
          onBlur={() => setActive(null)}
          onKeyDown={onKeyDown}
        >
          {[0, 50, 100].map((top) => (
            <div key={top} className="absolute inset-x-0 h-px bg-line" style={{ top: `${top}%` }} />
          ))}
          <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="absolute inset-0 size-full overflow-visible text-accent-blue" aria-hidden="true">
            <polygon points={`0,100 ${line} 100,100`} fill="currentColor" opacity="0.1" />
            <polyline points={line} fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" strokeLinecap="round" vectorEffect="non-scaling-stroke" />
          </svg>
          {active !== null && <div className="absolute inset-y-0 w-px bg-ink/30" style={{ left: `${x(active)}%` }} />}
          <span
            className="absolute size-3 -translate-1/2 rounded-full border-2 border-white bg-accent-blue"
            style={{ left: `${x(shown)}%`, top: `${y(points[shown].value)}%` }}
          />
          {active !== null && (
            <div
              role="status"
              className="pointer-events-none absolute z-10 rounded-sm bg-ink px-3 py-1.5 text-xs whitespace-nowrap text-white"
              style={{
                left: `${x(active)}%`,
                top: `${y(points[active].value)}%`,
                transform: `translate(${active === 0 ? "0" : active === last ? "-100%" : "-50%"}, calc(-100% - 12px))`,
              }}
            >
              <strong className="text-sm">{format(points[active].value)}</strong> <span className="text-white/70">{points[active].label}</span>
            </div>
          )}
        </div>
      </div>
      <div className="relative mt-3 mr-3 ml-12 h-4 text-xs text-ink-soft" aria-hidden="true">
        {points.map((p, i) => (
          <span key={p.label} className="absolute -translate-x-1/2" style={{ left: `${x(i)}%` }}>{p.label}</span>
        ))}
      </div>
      <details className="mt-4 text-sm">
        <summary className="w-fit cursor-pointer font-medium text-ink-soft hover:text-ink">Show as table</summary>
        <table className="mt-2 w-full max-w-xs">
          <caption className="sr-only">{title}</caption>
          <tbody>
            {points.map((p) => (
              <tr key={p.label} className="border-b border-line">
                <th scope="row" className="py-1.5 text-left font-medium">{p.label}</th>
                <td className="text-right tabular-nums">{format(p.value)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </details>
    </figure>
  );
}
