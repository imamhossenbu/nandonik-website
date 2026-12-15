import { describe, expect, it } from "vitest";
import { offerSchema, optionSetSchema, productSchema, settingsSchema } from "@/lib/validation/product";

const variant = { id: null, color: "লাল", size: "", colorHex: "#aa0000", price: "200", compareAtPrice: "", stock: "3", seenStock: 0, image: null };
const input = {
  id: null, newId: null, version: null, name: "ছাতা", slug: "", categoryId: "c", description: "", images: ["/a.jpg"], variantType: null, basePrice: "৫৫০", compareAtPrice: "", stock: "10", seenStock: 0,
  lowAt: "5", isFeatured: false, isNew: false, isVisible: true, variants: [],
};
const errors = (schema: typeof productSchema | typeof offerSchema | typeof settingsSchema, v: unknown) => {
  const r = schema.safeParse(v);
  return r.success ? [] : r.error.issues.map((i) => i.path.join("."));
};

describe("product form", () => {
  it("reads numbers typed on a Bangla keyboard, and empty old prices as none", () => {
    expect(productSchema.parse(input)).toMatchObject({ basePrice: 550, compareAtPrice: null, stock: 10 });
  });
  it("needs an old price above the price", () => {
    expect(errors(productSchema, { ...input, compareAtPrice: "550" })).toEqual(["compareAtPrice"]);
    expect(errors(productSchema, { ...input, compareAtPrice: "600" })).toEqual([]);
    expect(errors(productSchema, { ...input, variantType: "color", variants: [{ ...variant, compareAtPrice: "150" }] })).toEqual(["variants.0.compareAtPrice"]);
  });
  it("does not let two variants share a name, even with other spacing or case", () => {
    const variants = [{ ...variant, color: "Red" }, { ...variant, color: " red " }];
    expect(errors(productSchema, { ...input, variantType: "color", variants })).toEqual(["variants.1.label"]);
  });
  it("names a pair of colour and size, and needs both", () => {
    const pair = { ...variant, size: "M" };
    const r = productSchema.parse({ ...input, variantType: "both", variants: [pair, { ...pair, size: "L" }] });
    expect(r.variants[0]).toMatchObject({ label: "লাল / M", color: "লাল", size: "M", colorHex: "#aa0000" });
    expect(productSchema.parse({ ...input, variantType: "color", variants: [pair] }).variants[0]).toMatchObject({ label: "লাল", color: null, size: null });
    expect(errors(productSchema, { ...input, variantType: "both", variants: [variant] })).toEqual(["variants"]);
    expect(errors(productSchema, { ...input, variantType: "size", variants: [variant] })).toEqual(["variants"]);
    expect(errors(productSchema, { ...input, variantType: "color", variants: [{ ...variant, color: "লাল, নীল" }] })).toEqual(["variants.0.color"]);
  });
  it("needs a price only where one is used", () => {
    expect(errors(productSchema, { ...input, basePrice: "" })).toEqual(["basePrice"]);
    expect(errors(productSchema, { ...input, basePrice: "", variantType: "color", variants: [variant] })).toEqual([]);
    expect(errors(productSchema, { ...input, variantType: "color", variants: [] })).toEqual(["variants"]);
  });
  it("refuses half units, negatives, bad links and pictures from other sites", () => {
    expect(errors(productSchema, { ...input, stock: "1.5" })).toEqual(["stock"]);
    expect(errors(productSchema, { ...input, stock: "-1" })).toEqual(["stock"]);
    expect(errors(productSchema, { ...input, slug: "লাল ছাতা" })).toEqual(["slug"]);
    expect(errors(productSchema, { ...input, images: ["https://evil.example/x.jpg"] })).toEqual(["images.0"]);
    expect(errors(productSchema, { ...input, images: ["//evil.example/x.jpg"] })).toEqual(["images.0"]);
  });
});

describe("offer form", () => {
  const offer = { products: ["p"], kind: "percent", value: "20", starts: "2026-12-15T10:00", ends: "2026-12-16T10:00", countdown: true };
  it("reads times as Dhaka time", () => {
    expect(offerSchema.parse(offer)).toMatchObject({ value: 20, starts: "2026-12-15T04:00:00.000Z", ends: "2026-12-16T04:00:00.000Z" });
  });
  it("needs products, a sensible percent and an end after the start", () => {
    expect(errors(offerSchema, { ...offer, products: [] })).toEqual(["products"]);
    expect(errors(offerSchema, { ...offer, value: "95" })).toEqual(["value"]);
    expect(errors(offerSchema, { ...offer, kind: "amount", value: "95" })).toEqual([]);
    expect(errors(offerSchema, { ...offer, ends: offer.starts })).toEqual(["ends"]);
    expect(errors(offerSchema, { ...offer, ends: "" })).toEqual(["ends"]);
    expect(errors(offerSchema, { ...offer, ends: "2026-13-45T10:00" })).toEqual(["ends"]);
  });
});

describe("settings form", () => {
  const s = { phone: "", email: "", address: "", whatsapp: "", facebookPage: "", inside: "60", outside: "120", alertEmail: "" };
  it("allows blanks and takes the page name out of a Facebook link", () => {
    expect(settingsSchema.parse({ ...s, facebookPage: "https://www.facebook.com/nandonik.bd/?ref=x", phone: "+880 1712-345678" })).toMatchObject({ facebookPage: "nandonik.bd", phone: "01712345678" });
    expect(settingsSchema.parse({ ...s, facebookPage: "https://facebook.com/profile.php?id=1000123" }).facebookPage).toBe("1000123");
    expect(errors(settingsSchema, s)).toEqual([]);
  });
  it("refuses a bad number, email or charge", () => {
    expect(errors(settingsSchema, { ...s, phone: "123", alertEmail: "x", inside: "" })).toEqual(["phone", "inside", "alertEmail"]);
  });
});

describe("option set form", () => {
  const set = { id: null, kind: "color" as const, name: "রং", items: [{ name: "কালো", hex: "#111111" }] };
  it("needs a name, items, a colour for each colour, and no repeats", () => {
    const bad = (v: object) => { const r = optionSetSchema.safeParse({ ...set, ...v }); return r.success ? [] : r.error.issues.map((i) => String(i.path[0])); };
    expect(bad({})).toEqual([]);
    expect(bad({ name: " " })).toEqual(["name"]);
    expect(bad({ items: [] })).toEqual(["items"]);
    expect(bad({ items: [{ name: "কালো", hex: null }] })).toEqual(["items"]);
    expect(bad({ kind: "size", items: [{ name: "M", hex: null }, { name: "m", hex: null }] })).toEqual(["items"]);
  });
});
