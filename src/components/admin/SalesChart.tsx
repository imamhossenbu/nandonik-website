"use client";

import { ChevronDown } from "lucide-react";
import { useState } from "react";
import { byWeek } from "@/lib/admin/period";
import type { SeriesPoint } from "@/lib/admin/stats";
import { cn } from "@/lib/utils/cn";
import { rangeLabel } from "@/lib/utils/dates";
import { BN_MONTHS, formatNumber, formatPrice } from "@/lib/utils/format";
import { Fold } from "./Filters";

const hour = (h: number) => `${h % 12 || 12} ${h < 12 ? "AM" : "PM"}`;
const dayOf = (key: string) => Number(key.slice(8));
const monthDay = (key: string) => `${dayOf(key)} ${BN_MONTHS[Number(key.slice(5, 7)) - 1]}`;
const fullLabel = ({ key, end }: SeriesPoint) => (end ? rangeLabel(key, end) : key.length === 2 ? `${hour(Number(key))} – ${hour((Number(key) + 1) % 24)}` : monthDay(key));

/** A round number at or above the highest bar, split into four even steps. */
export function niceMax(max: number): number {
  if (max <= 0) return 400;
  const step = 10 ** Math.floor(Math.log10(max / 4));
  return [1, 2, 2.5, 5, 10].map((m) => m * step * 4).find((t) => t >= max)!;
}

/** One style for the whole axis: thousands as K once the top reaches 10,000. */
const tick = (n: number, top: number) => (top >= 10_000 && n > 0 ? `${Number((n / 1000).toFixed(1))}K` : formatNumber(n));

const BY_WEEK_FROM = 63;

/** Sales per hour for one day, per day, or per week for a long period. */
export function SalesChart({ series: raw, days }: { series: SeriesPoint[]; days: number }) {
  const weekly = days >= BY_WEEK_FROM;
  const series = weekly ? byWeek(raw) : raw;
  const [table, setTable] = useState(false);
  const [active, setActive] = useState<number | null>(null);
  const top = niceMax(Math.max(...series.map((s) => s.total), 0));
  const every = days === 1 ? 4 : days > 31 ? Math.ceil(series.length / 5) : days > 10 ? 5 : 1;
  const point = active === null ? null : series[active];
  const left = active === null ? 0 : ((active + 0.5) / series.length) * 100;

  return (
    <div>
      <div className="flex gap-2">
        <div aria-hidden className="text-muted flex h-52 w-9 shrink-0 flex-col justify-between text-right text-xs leading-none tabular-nums">
          {[4, 3, 2, 1, 0].map((i) => <span key={i} className="-translate-y-1/2 last:translate-y-1/2">{tick((top / 4) * i, top)}</span>)}
        </div>
        <div className="relative h-52 flex-1" onPointerLeave={() => setActive(null)}>
          {[0, 1, 2, 3, 4].map((i) => <div key={i} className={cn("absolute inset-x-0 h-px", i === 4 ? "bg-black/20" : "bg-black/6")} style={{ top: `${i * 25}%` }} />)}
          <div className="absolute inset-0 flex">
            {series.map((s, i) => (
              <button
                key={s.key}
                type="button"
                aria-label={`${fullLabel(s)}: ${formatPrice(s.total)}, ${formatNumber(s.orders)}টি অর্ডার`}
                onPointerEnter={() => setActive(i)}
                onClick={() => setActive(i)}
                onFocus={() => setActive(i)}
                onBlur={() => setActive(null)}
                className="flex h-full flex-1 items-end justify-center px-px outline-none focus-visible:bg-black/5"
              >
                {s.total > 0 && <span className={cn("animate-bar w-full max-w-6 rounded-t-[4px] transition-colors", active === i ? "bg-cta-hover" : "bg-cta")} style={{ height: `max(2px, ${(s.total / top) * 100}%)`, animationDelay: `${Math.min(i * 18, 500)}ms` }} />}
              </button>
            ))}
          </div>
          {point && (
            <div role="tooltip" className={cn("pointer-events-none absolute top-0 z-10 rounded-lg bg-white px-3 py-2 text-sm whitespace-nowrap shadow-pop ring-1 ring-black/5", left > 50 ? "-translate-x-full" : "")} style={{ left: `calc(${left}% + ${left > 50 ? -14 : 14}px)` }}>
              <p className="text-ink font-bold">{formatPrice(point.total)}</p>
              <p className="text-muted text-xs">{formatNumber(point.orders)}টি অর্ডার · {fullLabel(point)}</p>
            </div>
          )}
        </div>
      </div>
      <div aria-hidden className="text-muted mt-2 ml-11 flex text-xs">
        {series.map((s, i) => (
          <span key={s.key} className="w-0 flex-1 text-center whitespace-nowrap">
            {i % every === 0 ? (days === 1 ? hour(Number(s.key)) : days > 31 ? monthDay(s.key) : formatNumber(dayOf(s.key))) : ""}
          </span>
        ))}
      </div>
      <button type="button" aria-expanded={table} onClick={() => setTable(!table)} className="text-cta mt-4 flex items-center gap-1 text-sm font-medium">সংখ্যায় দেখুন <ChevronDown className={cn("h-4 w-4 transition-transform duration-200", table && "rotate-180")} /></button>
      <Fold open={table}>
        <div className="mt-2 max-h-64 overflow-y-auto">
          <table className="w-full text-left text-sm tabular-nums">
            <thead className="text-muted"><tr><th className="py-1.5 font-medium">{days === 1 ? "সময়" : weekly ? "সপ্তাহ" : "তারিখ"}</th><th className="text-right font-medium">অর্ডার</th><th className="text-right font-medium">বিক্রি</th></tr></thead>
            <tbody>
              {series.map((s) => <tr key={s.key} className="border-t border-black/5"><td className="py-1.5">{fullLabel(s)}</td><td className="text-right">{formatNumber(s.orders)}</td><td className="text-right">{formatPrice(s.total)}</td></tr>)}
            </tbody>
          </table>
        </div>
      </Fold>
    </div>
  );
}
