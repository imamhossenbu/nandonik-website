"use client";

import { useState } from "react";
import type { SeriesPoint } from "@/lib/admin/stats";
import { cn } from "@/lib/utils/cn";
import { formatNumber, formatPrice } from "@/lib/utils/format";

const MONTHS = ["জানুয়ারি", "ফেব্রুয়ারি", "মার্চ", "এপ্রিল", "মে", "জুন", "জুলাই", "আগস্ট", "সেপ্টেম্বর", "অক্টোবর", "নভেম্বর", "ডিসেম্বর"];

const hour = (h: number) => `${h % 12 || 12} ${h < 12 ? "AM" : "PM"}`;
const dayOf = (key: string) => Number(key.slice(8));
const fullLabel = (key: string) => (key.length === 2 ? `${hour(Number(key))} – ${hour((Number(key) + 1) % 24)}` : `${dayOf(key)} ${MONTHS[Number(key.slice(5, 7)) - 1]}`);

/** A round number at or above the highest bar, split into four even steps. */
export function niceMax(max: number): number {
  if (max <= 0) return 400;
  const step = 10 ** Math.floor(Math.log10(max / 4));
  return [1, 2, 2.5, 5, 10].map((m) => m * step * 4).find((t) => t >= max)!;
}

/** One style for the whole axis: thousands as K once the top reaches 10,000. */
const tick = (n: number, top: number) => (top >= 10_000 && n > 0 ? `${Number((n / 1000).toFixed(1))}K` : formatNumber(n));

/** Sales per day, or per hour when one day is shown. */
export function SalesChart({ series, days }: { series: SeriesPoint[]; days: number }) {
  const [active, setActive] = useState<number | null>(null);
  const top = niceMax(Math.max(...series.map((s) => s.total), 0));
  const every = days === 1 ? 4 : days > 7 ? 5 : 1;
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
                aria-label={`${fullLabel(s.key)}: ${formatPrice(s.total)}, ${formatNumber(s.orders)}টি অর্ডার`}
                onPointerEnter={() => setActive(i)}
                onClick={() => setActive(i)}
                onFocus={() => setActive(i)}
                onBlur={() => setActive(null)}
                className="flex h-full flex-1 items-end justify-center px-px outline-none focus-visible:bg-black/5"
              >
                {s.total > 0 && <span className={cn("w-full max-w-6 rounded-t-[4px] transition-colors", active === i ? "bg-cta-hover" : "bg-cta")} style={{ height: `max(2px, ${(s.total / top) * 100}%)` }} />}
              </button>
            ))}
          </div>
          {point && (
            <div role="tooltip" className={cn("pointer-events-none absolute top-0 z-10 rounded-lg bg-white px-3 py-2 text-sm whitespace-nowrap shadow-pop ring-1 ring-black/5", left > 50 ? "-translate-x-full" : "")} style={{ left: `calc(${left}% + ${left > 50 ? -14 : 14}px)` }}>
              <p className="text-ink font-bold">{formatPrice(point.total)}</p>
              <p className="text-muted text-xs">{formatNumber(point.orders)}টি অর্ডার · {fullLabel(point.key)}</p>
            </div>
          )}
        </div>
      </div>
      <div aria-hidden className="text-muted mt-2 ml-11 flex text-xs">
        {series.map((s, i) => (
          <span key={s.key} className="w-0 flex-1 text-center whitespace-nowrap">
            {i % every === 0 ? (days === 1 ? hour(Number(s.key)) : formatNumber(dayOf(s.key))) : ""}
          </span>
        ))}
      </div>
      <details className="mt-4 text-sm">
        <summary className="text-cta w-fit cursor-pointer">সংখ্যায় দেখুন</summary>
        <div className="mt-2 max-h-64 overflow-y-auto">
          <table className="w-full text-left tabular-nums">
            <thead className="text-muted"><tr><th className="py-1.5 font-medium">{days === 1 ? "সময়" : "তারিখ"}</th><th className="text-right font-medium">অর্ডার</th><th className="text-right font-medium">বিক্রি</th></tr></thead>
            <tbody>
              {series.map((s) => <tr key={s.key} className="border-t border-black/5"><td className="py-1.5">{fullLabel(s.key)}</td><td className="text-right">{formatNumber(s.orders)}</td><td className="text-right">{formatPrice(s.total)}</td></tr>)}
            </tbody>
          </table>
        </div>
      </details>
    </div>
  );
}
