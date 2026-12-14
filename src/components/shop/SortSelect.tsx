"use client";

import { useRouter } from "next/navigation";
import { ChevronDown } from "lucide-react";
import { toSearchString, type ProductQuery, type SortKey } from "@/lib/utils/catalog";

const OPTIONS: { value: SortKey; label: string }[] = [
  { value: "newest", label: "নতুন আগে" },
  { value: "price_asc", label: "দাম: কম থেকে বেশি" },
  { value: "price_desc", label: "দাম: বেশি থেকে কম" },
];

export function SortSelect({ basePath, current }: { basePath: string; current: ProductQuery }) {
  const router = useRouter();
  return (
    <label className="relative inline-flex items-center">
      <span className="sr-only">সাজান</span>
      <select
        aria-label="সাজান"
        value={current.sort ?? "newest"}
        onChange={(e) => router.push(basePath + toSearchString({ ...current, sort: e.target.value as SortKey }), { scroll: false })}
        className="text-navy focus:ring-gold/30 h-10 appearance-none rounded-full border border-navy/15 bg-white pr-9 pl-4 text-sm font-medium focus:ring-4 focus:outline-none"
      >
        {OPTIONS.map((o) => (
          <option key={o.value} value={o.value}>{o.label}</option>
        ))}
      </select>
      <ChevronDown className="text-navy pointer-events-none absolute right-3 h-4 w-4" />
    </label>
  );
}
