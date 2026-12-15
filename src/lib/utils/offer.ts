/** The offer part of a product row. All four are set, or none. */
export interface OfferColumns {
  offer_kind: "percent" | "amount" | null;
  offer_value: number | null;
  offer_starts: string | null;
  offer_ends: string | null;
}

export const offerRuns = (o: OfferColumns, at: number) => !!o.offer_kind && at >= Date.parse(o.offer_starts!) && at < Date.parse(o.offer_ends!);

/** The same rule as `sale_price` in the database, which has the last word when an order is placed. */
export function salePrice(price: number, o: OfferColumns, at: number): number {
  if (!offerRuns(o, at)) return price;
  if (o.offer_kind === "percent") return Math.max(1, Math.round((price * (100 - o.offer_value!)) / 100));
  return o.offer_value! < price ? price - o.offer_value! : price;
}

/** When an offer next starts or ends, so cached prices are not kept past it. */
export function nextOfferChange(rows: OfferColumns[], at: number): number | null {
  const times = rows.flatMap((r) => (r.offer_kind ? [Date.parse(r.offer_starts!), Date.parse(r.offer_ends!)] : [])).filter((t) => t > at);
  return times.length ? Math.min(...times) : null;
}
