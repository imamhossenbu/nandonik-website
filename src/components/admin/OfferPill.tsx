import type { AdminOffer } from "@/lib/admin/catalog";
import { cn } from "@/lib/utils/cn";
import { formatNumber, formatPrice } from "@/lib/utils/format";

export const OFFER_STATE = {
  running: { label: "চলছে", cls: "bg-emerald-50 text-emerald-700 ring-emerald-200" },
  upcoming: { label: "আসছে", cls: "bg-sky-50 text-sky-700 ring-sky-200" },
  ended: { label: "শেষ", cls: "bg-gray-100 text-gray-600 ring-gray-200" },
} as const;

export const offerText = (o: Pick<AdminOffer, "kind" | "value">) => (o.kind === "percent" ? `${formatNumber(o.value)}% ছাড়` : `${formatPrice(o.value)} ছাড়`);

export function OfferPill({ state, children }: { state: AdminOffer["state"]; children?: React.ReactNode }) {
  return <span className={cn("inline-block rounded-full px-2 py-0.5 text-xs font-semibold whitespace-nowrap ring-1", OFFER_STATE[state].cls)}>{children ?? OFFER_STATE[state].label}</span>;
}
