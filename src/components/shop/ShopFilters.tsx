"use client";

import { Check, RotateCcw } from "lucide-react";
import { useState } from "react";
import { Checkbox } from "@/components/ui/Checkbox";
import { niceStep, RangeSlider } from "@/components/ui/RangeSlider";
import { useFilterNav } from "@/lib/hooks/useFilterNav";
import { cn } from "@/lib/utils/cn";
import type { Facets, ProductQuery } from "@/lib/utils/catalog";
import { formatPrice } from "@/lib/utils/format";
import type { Category } from "@/types";
import { PRICE_PRESETS } from "./filterLabels";

interface Props {
  basePath: string;
  categories: Category[];
  facets: Facets;
  current: ProductQuery;
  /** On a category page the category comes from the path, so the list is hidden. */
  lockCategory?: boolean;
  /** Extra control beside the reset link (the mobile sheet's close button). */
  headerAction?: React.ReactNode;
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <fieldset className="border-b border-navy/8 pb-5 last:border-0 last:pb-0">
      <legend className="text-navy mb-3 text-[15px] font-semibold">{title}</legend>
      {children}
    </fieldset>
  );
}

const countCls = "ml-auto rounded-full bg-navy/5 px-2 py-0.5 text-xs font-medium tabular-nums text-gray-600";

function CheckRow({ label, count, checked, onChange }: { label: string; count?: number; checked: boolean; onChange: () => void }) {
  return (
    <label className="hover:bg-sky/40 flex cursor-pointer items-center gap-3 rounded-xl px-2 py-2 text-sm text-gray-800">
      <Checkbox checked={checked} onChange={onChange} />
      {label}
      {count !== undefined && <span className={countCls}>{count}</span>}
    </label>
  );
}

const BARS = 16;

/** Two handles over a hill that shows where most products are. Moves freely; applies when let go. */
function PriceSlider({ prices, price, min, max, onCommit }: { prices: number[]; price: { min: number; max: number }; min?: number; max?: number; onCommit: (min?: number, max?: number) => void }) {
  const [moving, setMoving] = useState<[number, number] | null>(null);
  const step = niceStep(price.max - price.min);
  const low = Math.floor(price.min / step) * step;
  const high = Math.max(low + step, Math.ceil(price.max / step) * step);
  const fit = (n: number) => Math.min(high, Math.max(low, n));
  const value: [number, number] = [fit(min ?? low), fit(max ?? high)];
  const bars = Array.from({ length: BARS }, () => 0);
  for (const p of prices) bars[Math.min(BARS - 1, Math.floor(((p - low) / (high - low)) * BARS))]++;
  const [a, b] = moving ?? value;
  return (
    <div>
      <RangeSlider min={low} max={high} step={step} value={value} bars={bars} labels={["সর্বনিম্ন দাম", "সর্বোচ্চ দাম"]} format={formatPrice} onChange={setMoving} onCommit={([x, y]) => { setMoving(null); onCommit(x > low ? x : undefined, y < high ? y : undefined); }} />
      <p aria-hidden className="mt-2 flex items-center justify-between text-sm font-semibold tabular-nums">
        <span className="bg-navy/5 text-navy rounded-lg px-2.5 py-1">{formatPrice(a)}</span>
        <span className="bg-navy/15 h-px flex-1 mx-2" />
        <span className="bg-navy/5 text-navy rounded-lg px-2.5 py-1">{formatPrice(b)}</span>
      </p>
    </div>
  );
}

export function ShopFilters({ basePath, categories, facets, current, lockCategory, headerAction }: Props) {
  const go = useFilterNav(basePath);
  const options = current.options ?? [];

  const toggleOption = (label: string) => {
    const next = options.includes(label) ? options.filter((o) => o !== label) : [...options, label];
    go({ ...current, options: next.length ? next : undefined });
  };

  const counts = new Map(facets.categories.map((c) => [c.slug, c.count]));
  const total = facets.categories.reduce((n, c) => n + c.count, 0);

  return (
    <div className="space-y-5">
      <div className="flex items-center gap-3">
        <h2 className="text-navy mr-auto text-lg font-bold">ফিল্টার</h2>
        <button
          type="button"
          aria-label="সব রিসেট"
          onClick={() => go({ q: current.q })}
          className="text-gold hover:text-navy inline-flex items-center gap-1 text-sm font-semibold transition"
        >
          <RotateCcw className="h-3.5 w-3.5" /> রিসেট
        </button>
        {headerAction}
      </div>

      {!lockCategory && (
        <Section title="ক্যাটাগরি">
          <div className="space-y-1" role="radiogroup">
            {[{ id: "all", name: "সব পণ্য", slug: undefined as string | undefined }, ...categories].map((c) => {
              const checked = current.category === c.slug;
              return (
                <button
                  key={c.id}
                  type="button"
                  role="radio"
                  aria-checked={checked}
                  onClick={() => go({ ...current, category: c.slug })}
                  className={cn(
                    "flex w-full items-center gap-3 rounded-xl px-2 py-2 text-left text-sm transition",
                    checked ? "bg-navy text-white" : "text-gray-800 hover:bg-sky/40",
                  )}
                >
                  <span className={cn("grid h-4 w-4 place-items-center rounded-full border-2", checked ? "border-gold" : "border-navy/25")}>
                    {checked && <span className="bg-gold h-1.5 w-1.5 rounded-full" />}
                  </span>
                  {c.name}
                  <span className={cn(countCls, checked && "bg-white/15 text-white")}>{c.slug ? (counts.get(c.slug) ?? 0) : total}</span>
                </button>
              );
            })}
          </div>
        </Section>
      )}

      <Section title="দাম">
        <div className="mb-3 flex flex-wrap gap-2">
          {PRICE_PRESETS.filter((p) => !facets.price || ((p.min ?? 0) <= facets.price.max && (p.max ?? Infinity) >= facets.price.min)).map((p) => {
            const on = current.minPrice === p.min && current.maxPrice === p.max;
            return (
              <button
                key={p.label}
                type="button"
                aria-pressed={on}
                onClick={() => go({ ...current, minPrice: on ? undefined : p.min, maxPrice: on ? undefined : p.max })}
                className={cn(
                  "rounded-full border px-3 py-1.5 text-xs font-medium transition",
                  on ? "border-navy bg-navy text-white" : "border-navy/15 text-gray-700 hover:border-navy/40",
                )}
              >
                {p.label}
              </button>
            );
          })}
        </div>
        {facets.price && facets.price.max > facets.price.min && <PriceSlider prices={facets.prices} price={facets.price} min={current.minPrice} max={current.maxPrice} onCommit={(minPrice, maxPrice) => go({ ...current, minPrice, maxPrice })} />}
      </Section>

      <Section title="প্রাপ্যতা ও অফার">
        <CheckRow label="শুধু স্টকে আছে" count={facets.inStock} checked={!!current.inStock} onChange={() => go({ ...current, inStock: !current.inStock || undefined })} />
        <CheckRow label="ছাড়ে আছে" count={facets.onSale} checked={!!current.onSale} onChange={() => go({ ...current, onSale: !current.onSale || undefined })} />
      </Section>

      {facets.sizes.length > 0 && (
        <Section title={facets.sizeCategories.length ? `সাইজ · ${facets.sizeCategories.join(", ")}` : "সাইজ"}>
          <div className="flex flex-wrap gap-2">
            {facets.sizes.map((s) => {
              const on = options.includes(s.label);
              return (
                <label
                  key={s.label}
                  className={cn(
                    "cursor-pointer rounded-xl border px-3 py-1.5 text-sm font-medium transition has-[:focus-visible]:ring-4 has-[:focus-visible]:ring-gold/30",
                    on ? "border-navy bg-navy text-white" : "border-navy/15 text-gray-700 hover:border-navy/40",
                  )}
                >
                  <input type="checkbox" className="sr-only" checked={on} onChange={() => toggleOption(s.label)} />
                  {s.label}
                </label>
              );
            })}
          </div>
        </Section>
      )}

      {facets.colors.length > 0 && (
        <Section title={facets.colorCategories.length ? `রং · ${facets.colorCategories.join(", ")}` : "রং"}>
          <div className="flex flex-wrap gap-2">
            {facets.colors.map((c) => {
              const on = options.includes(c.label);
              return (
                <label
                  key={c.label}
                  className={cn(
                    "flex cursor-pointer items-center gap-2 rounded-full border py-1 pr-3 pl-1 text-sm transition has-[:focus-visible]:ring-4 has-[:focus-visible]:ring-gold/30",
                    on ? "border-navy bg-navy/5 font-semibold text-navy" : "border-navy/15 text-gray-700 hover:border-navy/40",
                  )}
                >
                  <input type="checkbox" className="sr-only" checked={on} onChange={() => toggleOption(c.label)} />
                  <span
                    aria-hidden
                    className={cn("grid h-6 w-6 place-items-center rounded-full ring-1 ring-black/10", on && "ring-2 ring-navy ring-offset-1")}
                    style={{ backgroundColor: c.colorHex }}
                  >
                    {on && <Check className="h-3.5 w-3.5 text-white mix-blend-difference" strokeWidth={3} />}
                  </span>
                  {c.label}
                </label>
              );
            })}
          </div>
        </Section>
      )}
    </div>
  );
}
