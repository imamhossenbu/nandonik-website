import { describe, expect, it } from "vitest";
import { nextOfferChange, salePrice } from "@/lib/utils/offer";
import { toProduct, type ProductRow } from "@/lib/api/rows";
import { discountBadge } from "@/lib/utils/catalog";

const at = Date.parse("2026-12-15T10:00:00Z");
const offer = { offer_kind: "percent", offer_value: 20, offer_starts: "2026-12-15T09:00:00Z", offer_ends: "2026-12-15T12:00:00Z" } as const;
const none = { offer_kind: null, offer_value: null, offer_starts: null, offer_ends: null };
const row = (o: Partial<ProductRow> = {}): ProductRow => ({
  id: "p", name: "ছাতা", slug: "p", category_id: "c", description: "", images: ["/a.jpg"], base_price: 500, compare_at_price: null, variant_type: null, stock: 3,
  is_featured: false, is_new: false, is_visible: true, created_at: "2026-01-01T00:00:00Z", updated_at: "2026-01-01T00:00:00Z", low_at: 5, offer_countdown: true, ...none, product_variants: [], ...o,
});

describe("offers", () => {
  it("runs from its start up to, but not at, its end", () => {
    expect(salePrice(500, offer, at)).toBe(400);
    expect(salePrice(500, offer, Date.parse(offer.offer_starts))).toBe(400);
    expect(salePrice(500, offer, Date.parse(offer.offer_starts) - 1)).toBe(500);
    expect(salePrice(500, offer, Date.parse(offer.offer_ends))).toBe(500);
    expect(salePrice(500, none, at)).toBe(500);
  });

  it("shows the regular price struck through, and a higher old price if there was one", () => {
    expect(toProduct(row(offer), at)).toMatchObject({ basePrice: 400, compareAtPrice: 500, offer: { endsAt: offer.offer_ends, countdown: true } });
    expect(toProduct(row({ ...offer, compare_at_price: 700 }), at)).toMatchObject({ basePrice: 400, compareAtPrice: 700 });
  });

  it("says nothing about an offer that is not running", () => {
    for (const t of [at - 5 * 3600_000, at + 5 * 3600_000]) {
      const p = toProduct(row(offer), t);
      expect(p).toMatchObject({ basePrice: 500, compareAtPrice: undefined });
      expect(p.offer).toBeUndefined();
    }
  });

  it("knows when prices change next", () => {
    const later = row({ ...offer, offer_starts: "2026-12-15T11:00:00Z", offer_ends: "2026-12-20T00:00:00Z" });
    expect(nextOfferChange([row(offer), later, row()], at)).toBe(Date.parse("2026-12-15T11:00:00Z"));
    expect(nextOfferChange([row(offer)], at)).toBe(Date.parse(offer.offer_ends));
    expect(nextOfferChange([row(), row({ ...offer, offer_ends: "2026-12-15T09:30:00Z" })], at)).toBeNull();
  });
});

describe("discount badge", () => {
  const v = (id: string, price: number, compareAtPrice?: number) => ({ id, productId: "p", label: id, price, compareAtPrice, stock: 1 });
  const p = toProduct(row(), at);
  it("matches the prices next to it, and says 'up to' when only another variant has the bigger discount", () => {
    expect(discountBadge({ ...p, compareAtPrice: 1000 })).toBe("-50%");
    expect(discountBadge({ ...p, variants: [v("a", 750, 1000), v("b", 750, 1500)] })).toBe("50% পর্যন্ত ছাড়");
    expect(discountBadge({ ...p, variants: [v("a", 750, 1000), v("b", 900, 1200)] })).toBe("-25%");
    expect(discountBadge(p)).toBeNull();
  });
});
