import { cn } from "@/lib/utils/cn";

// Apart from FormField, because a server component cannot read plain values out of a "use client" file.

/** Shared input look: left icon slot, gold focus ring, rose when invalid. */
export const fieldCls =
  "w-full rounded-xl border border-navy/15 bg-white py-3 pr-4 text-[15px] text-navy placeholder:text-gray-400 transition duration-200 hover:border-navy/30 focus:border-gold focus:ring-4 focus:ring-gold/20 focus:outline-none aria-invalid:border-rose-400 aria-invalid:focus:ring-rose-100";

export function inputClass(hasIcon: boolean, extra?: string) {
  return cn(fieldCls, hasIcon ? "pl-11" : "pl-4", extra);
}
