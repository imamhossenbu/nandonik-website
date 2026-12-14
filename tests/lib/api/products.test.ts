import { PRODUCTS } from "@/data/products";
import fs from "node:fs";
import path from "node:path";
import { describe, expect, it, vi } from "vitest";

vi.mock("@/lib/utils/delay", () => ({ delay: () => Promise.resolve() }));

import { getCategories } from "@/lib/api/categories";
import { getFeaturedProducts, getProductBySlug, getProductFacets, getProducts, getRelatedProducts } from "@/lib/api/products";
import { HERO_SLIDES } from "@/data/hero-slides";

const publicFile = (p: string) => fs.existsSync(path.join(process.cwd(), "public", p));

describe("product api", () => {
  it("returns null for an unknown slug", async () => {
    expect(await getProductBySlug("does-not-exist")).toBeNull();
  });

  it("finds a product by slug", async () => {
    const [first] = await getProducts();
    expect((await getProductBySlug(first.slug))?.id).toBe(first.id);
  });

  it("has 12-24 products with existing images and categories", async () => {
    const products = await getProducts();
    const categoryIds = new Set((await getCategories()).map((c) => c.id));
    expect(products.length).toBeGreaterThanOrEqual(12);
    expect(products.length).toBeLessThanOrEqual(24);
    for (const p of products) {
      expect(categoryIds.has(p.categoryId), p.slug).toBe(true);
      for (const img of [...p.images, ...p.variants.flatMap((v) => (v.image ? [v.image] : []))]) {
        expect(publicFile(img), img).toBe(true);
      }
    }
  });

  it("covers the variant cases the UI must handle", async () => {
    const products = await getProducts();
    expect(products.some((p) => p.variantType === "size")).toBe(true);
    expect(products.some((p) => p.variantType === "color" && p.variants.every((v) => v.colorHex))).toBe(true);
    expect(products.some((p) => p.variantType === null)).toBe(true);
    expect(products.some((p) => p.variants.some((v) => v.stock === 0))).toBe(true);
    expect(products.filter((p) => p.variants.length === 0 ? p.compareAtPrice : p.variants.some((v) => v.compareAtPrice)).length).toBeGreaterThanOrEqual(5);
  });

  it("featured products are all discounted", async () => {
    const featured = await getFeaturedProducts();
    expect(featured.length).toBeGreaterThan(0);
    expect(featured.every((p) => (p.variants.length ? p.variants.some((v) => v.compareAtPrice) : p.compareAtPrice))).toBe(true);
  });

  it("related products share category and exclude the product", async () => {
    const [first] = await getProducts();
    const related = await getRelatedProducts(first);
    expect(related.every((p) => p.categoryId === first.categoryId && p.id !== first.id)).toBe(true);
  });

  it("category and hero images exist", async () => {
    for (const c of await getCategories()) expect(publicFile(c.image), c.image).toBe(true);
    for (const img of HERO_SLIDES.flatMap((s) => s.images)) expect(publicFile(img), img).toBe(true);
  });

  it("every colour variant has its own existing photo", () => {
    for (const p of PRODUCTS.filter((x) => x.variantType === "color")) {
      for (const v of p.variants) {
        expect(v.image, `${p.id}/${v.label}`).toBeTruthy();
        expect(publicFile(v.image!), v.image).toBe(true);
      }
    }
  });

  it("facets for a chosen category drop other categories' options but keep all category counts", async () => {
    const f = await getProductFacets({ category: "umbrella" });
    expect(f.sizes).toEqual([]);
    expect(f.colors.length).toBeGreaterThan(0);
    expect(f.categories.map((c) => c.slug)).toEqual(["attar", "honey", "umbrella", "mini-fan"]);
  });

  it("has a honey category with products", async () => {
    const honey = await getProducts({ category: "honey" });
    expect(honey.length).toBeGreaterThanOrEqual(4);
    expect(honey.every((p) => p.images.length > 0)).toBe(true);
  });
});
