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
   * Chat and social links. Fill these in before launch; leave one as "" to hide it everywhere.
   * whatsapp: the WhatsApp number (e.g. "01712345678"); facebookPage: the page's username from
   * facebook.com/<username> — Messenger uses the same page (m.me/<username>).
   */
  social: { whatsapp: "01XXXXXXXXX", facebookPage: "YOUR_PAGE" },
  /**
   * Home-page special offer. Set `endsAt` to an ISO time (e.g. "2026-12-31T23:59:00+06:00")
   * to show a countdown; leave null for no countdown. Offer prices come from each product's compare-at price.
   */
  offer: { endsAt: null as string | null },
} as const;
