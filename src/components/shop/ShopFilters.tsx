"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Button } from "@/components/ui/Button";
import { cn } from "@/lib/utils/cn";
import { toSearchString, type ProductQuery } from "@/lib/utils/catalog";
import type { Category } from "@/types";

interface Props {
  basePath: string;
  categories: Category[];
  current: ProductQuery;
  /** On a category page the category comes from the path, so the list is hidden. */
  lockCategory?: boolean;
  onApplied?: () => void;
}

export function ShopFilters({ basePath, categories, current, lockCategory, onApplied }: Props) {
  const router = useRouter();
  const [min, setMin] = useState(current.minPrice?.toString() ?? "");
  const [max, setMax] = useState(current.maxPrice?.toString() ?? "");

  const go = (next: ProductQuery) => {
    router.push(basePath + toSearchString(next), { scroll: false });
    onApplied?.();
  };

  const toNum = (v: string) => (v.trim() === "" || Number.isNaN(Number(v)) ? undefined : Math.max(0, Math.floor(Number(v))));

  return (
    <div className="space-y-6">
      {!lockCategory && (
        <fieldset>
          <legend className="text-navy mb-3 font-semibold">ক্যাটাগরি</legend>
          <div className="space-y-1.5" role="radiogroup">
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
                    "flex w-full items-center gap-3 rounded-xl px-3 py-2 text-left text-sm transition",
                    checked ? "bg-navy text-white" : "text-navy hover:bg-sky/50",
                  )}
                >
                  <span className={cn("h-4 w-4 rounded-full border-2", checked ? "border-gold bg-gold" : "border-navy/30")} />
                  {c.name}
                </button>
              );
            })}
          </div>
        </fieldset>
      )}

      <fieldset>
        <legend className="text-navy mb-3 font-semibold">দামের সীমা (৳)</legend>
        <form
          className="space-y-3"
          onSubmit={(e) => {
            e.preventDefault();
            go({ ...current, minPrice: toNum(min), maxPrice: toNum(max) });
          }}
        >
          <div className="flex items-center gap-2">
            <input
              aria-label="সর্বনিম্ন দাম"
              inputMode="numeric"
              placeholder="সর্বনিম্ন"
              value={min}
              onChange={(e) => setMin(e.target.value)}
              className="focus:ring-gold/30 h-10 w-full min-w-0 rounded-xl border border-navy/15 px-3 text-sm focus:ring-4 focus:outline-none"
            />
            <span className="text-gray-400">–</span>
            <input
              aria-label="সর্বোচ্চ দাম"
              inputMode="numeric"
              placeholder="সর্বোচ্চ"
              value={max}
              onChange={(e) => setMax(e.target.value)}
              className="focus:ring-gold/30 h-10 w-full min-w-0 rounded-xl border border-navy/15 px-3 text-sm focus:ring-4 focus:outline-none"
            />
          </div>
          <Button type="submit" variant="navy" size="sm" className="w-full" aria-label="দাম প্রয়োগ করুন">
            প্রয়োগ করুন
          </Button>
        </form>
      </fieldset>

      <Button
        type="button"
        variant="ghost"
        size="sm"
        className="w-full"
        onClick={() => {
          setMin("");
          setMax("");
          go({ q: current.q });
        }}
      >
        রিসেট
      </Button>
    </div>
  );
}
