"use client";

import { X } from "lucide-react";
import { useFilterNav } from "@/lib/hooks/useFilterNav";
import type { ProductQuery } from "@/lib/utils/catalog";
import type { Category } from "@/types";
import { priceLabel } from "./filterLabels";

interface Props {
  basePath: string;
  categories: Category[];
  current: ProductQuery;
}

export function ActiveFilters({ basePath, categories, current }: Props) {
  const go = useFilterNav(basePath);

  const chips: { label: string; next: ProductQuery }[] = [];
  if (current.category) {
    const name = categories.find((c) => c.slug === current.category)?.name ?? current.category;
    chips.push({ label: name, next: { ...current, category: undefined } });
  }
  const price = priceLabel(current.minPrice, current.maxPrice);
  if (price) chips.push({ label: price, next: { ...current, minPrice: undefined, maxPrice: undefined } });
  if (current.inStock) chips.push({ label: "স্টকে আছে", next: { ...current, inStock: undefined } });
  if (current.onSale) chips.push({ label: "ছাড়ে আছে", next: { ...current, onSale: undefined } });
  for (const o of current.options ?? []) {
    const rest = (current.options ?? []).filter((x) => x !== o);
    chips.push({ label: o, next: { ...current, options: rest.length ? rest : undefined } });
  }

  if (chips.length === 0) return null;

  return (
    <div className="flex flex-wrap items-center gap-2">
      {chips.map((c) => (
        <button
          key={c.label}
          type="button"
          aria-label={`${c.label} সরান`}
          onClick={() => go(c.next)}
          className="text-navy border-navy/10 bg-sky/50 hover:bg-sky inline-flex items-center gap-1.5 rounded-full border py-1 pr-2 pl-3 text-sm font-medium transition"
        >
          {c.label}
          <X className="h-3.5 w-3.5" />
        </button>
      ))}
      <button type="button" onClick={() => go({ q: current.q })} className="text-gold hover:text-navy px-1 text-sm font-semibold underline-offset-4 hover:underline">
        সব মুছুন
      </button>
    </div>
  );
}
