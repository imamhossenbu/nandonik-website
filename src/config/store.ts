import type { DeliveryZone } from "@/types";

export const STORE = {
  name: "নান্দনিক",
  tagline: "সব দরকারি পণ্য এক ঠিকানায়",
  phone: "01XXXXXXXXX",
  email: "info@example.com",
  address: "ঢাকা, বাংলাদেশ",
  insideDhakaDistrict: "ঢাকা",
  deliveryCharge: { inside_dhaka: 60, outside_dhaka: 120 } satisfies Record<DeliveryZone, number>,
} as const;
