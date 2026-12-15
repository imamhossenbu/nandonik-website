import { describe, expect, it } from "vitest";
import { toProduct, toSettings } from "@/lib/api/rows";

const row = {
  id: "p", name: "আতর", slug: "atar", category_id: "c", description: "", images: ["/a.jpg"], base_price: 300, compare_at_price: null, variant_type: "size", stock: 0,
  is_featured: false, is_new: true, is_visible: true, created_at: "2026-12-01T10:00:00Z", updated_at: "2026-12-01T10:00:00Z", low_at: 5,
  offer_kind: null, offer_value: null, offer_starts: null, offer_ends: null, offer_countdown: true,
  product_variants: [
    { id: "v2", product_id: "p", label: "6ml", color: null, size: null, color_hex: null, price: 550, compare_at_price: 700, stock: 2, image: null, position: 1 },
    { id: "v1", product_id: "p", label: "3ml", color: null, size: null, color_hex: null, price: 300, compare_at_price: null, stock: 5, image: null, position: 0 },
  ],
};

describe("toProduct", () => {
  it("keeps variants in the owner's order and drops empty values", () => {
    const p = toProduct(row, 0);
    expect(p.variants.map((v) => v.label)).toEqual(["3ml", "6ml"]);
    expect(p.variants[1]).toEqual({ id: "v2", productId: "p", label: "6ml", colorHex: undefined, price: 550, compareAtPrice: 700, stock: 2, image: undefined });
    expect(p.compareAtPrice).toBeUndefined();
  });

  it("gives a product without pictures the placeholder, so pages never break", () => {
    expect(toProduct({ ...row, images: [] }, 0).images).toEqual(["/brand/no-image.svg"]);
  });
});

it("toSettings groups the delivery charges", () => {
  expect(toSettings({ phone: "", email: "", address: "ঢাকা", whatsapp: "", facebook_page: "", delivery_inside: 70, delivery_outside: 130 })).toEqual({
    phone: "", email: "", address: "ঢাকা", whatsapp: "", facebookPage: "", deliveryCharge: { inside_dhaka: 70, outside_dhaka: 130 },
  });
});
