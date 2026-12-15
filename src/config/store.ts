/** Fixed shop facts. Phone, address, social links and delivery charges are edited in the admin settings. */
export const STORE = {
  name: "নান্দনিক",
  tagline: "সব দরকারি পণ্য এক ঠিকানায়",
  insideDhakaDistrict: "ঢাকা",
  /**
   * Home-page special offer. Set `endsAt` to an ISO time (e.g. "2026-12-31T23:59:00+06:00")
   * to show a countdown; leave null for no countdown. Offer prices come from each product's compare-at price.
   */
  offer: { endsAt: null as string | null },
} as const;
