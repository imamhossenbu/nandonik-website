import type { DeliveryZone } from "@/types";

export const STORE = {
  name: "নান্দনিক",
  tagline: "সব দরকারি পণ্য এক ঠিকানায়",
  phone: "01XXXXXXXXX",
  email: "info@example.com",
  address: "ঢাকা, বাংলাদেশ",
  insideDhakaDistrict: "ঢাকা",
  deliveryCharge: { inside_dhaka: 60, outside_dhaka: 120 } satisfies Record<DeliveryZone, number>,
  /**
   * Home-page special offer. Set `endsAt` to an ISO time (e.g. "2026-12-31T23:59:00+06:00")
   * to show a countdown; leave null for no countdown. Offer prices come from each product's compare-at price.
   */
  offer: { endsAt: null as string | null },
} as const;
