import { describe, expect, it } from "vitest";
import { filterAndSortProducts, getDisplayPrice, getFacets, getTotalStock, parseProductQuery, toSearchString } from "@/lib/utils/catalog";
import type { Category, Product } from "@/types";

const categories: Category[] = [
  { id: "c1", name: "আতর", slug: "attar", image: "" },
  { id: "c2", name: "ছাতা", slug: "umbrella", image: "" },
];

function product(p: Partial<Product> & Pick<Product, "id" | "name">): Product {
  return {
    slug: p.id, categoryId: "c1", description: "", images: [], basePrice: 100,
    variantType: null, variants: [], stock: 5, isFeatured: false, isNew: false,
    createdAt: "2026-01-01T00:00:00Z", ...p,
  };
}

const attar = product({
  id: "a1", name: "রোজ আতর", categoryId: "c1", basePrice: 500, variantType: "size", createdAt: "2026-03-01T00:00:00Z",
  variants: [
    { id: "v1", productId: "a1", label: "6ml", price: 550, stock: 3 },
    { id: "v2", productId: "a1", label: "3ml", price: 300, compareAtPrice: 400, stock: 0 },
  ],
});
const umbrella = product({ id: "u1", name: "Auto ছাতা", categoryId: "c2", basePrice: 800, createdAt: "2026-02-01T00:00:00Z" });
const umbrella2 = product({ id: "u2", name: "রংধনু ছাতা", categoryId: "c2", basePrice: 450, createdAt: "2026-04-01T00:00:00Z" });
const all = [attar, umbrella, umbrella2];

describe("getDisplayPrice", () => {
  it("uses the cheapest variant price and its compare price", () => {
    expect(getDisplayPrice(attar)).toEqual({ price: 300, compareAtPrice: 400 });
  });
  it("falls back to base price without variants", () => {
    expect(getDisplayPrice(umbrella)).toEqual({ price: 800, compareAtPrice: undefined });
  });
});

describe("getTotalStock", () => {
  it("sums variant stock", () => {
    expect(getTotalStock(attar)).toBe(3);
  });
  it("uses product stock without variants", () => {
    expect(getTotalStock(umbrella)).toBe(5);
  });
});

describe("filterAndSortProducts", () => {
  it("filters by category slug", () => {
    expect(filterAndSortProducts(all, categories, { category: "attar" }).map((p) => p.id)).toEqual(["a1"]);
  });
  it("filters by display price range", () => {
    const ids = filterAndSortProducts(all, categories, { minPrice: 350, maxPrice: 600 }).map((p) => p.id);
    expect(ids).toEqual(["u2"]);
  });
  it("sorts by price ascending", () => {
    expect(filterAndSortProducts(all, categories, { sort: "price_asc" }).map((p) => p.id)).toEqual(["a1", "u2", "u1"]);
  });
  it("sorts by price descending", () => {
    expect(filterAndSortProducts(all, categories, { sort: "price_desc" }).map((p) => p.id)).toEqual(["u1", "u2", "a1"]);
  });
  it("sorts newest first by default", () => {
    expect(filterAndSortProducts(all, categories, {}).map((p) => p.id)).toEqual(["u2", "a1", "u1"]);
  });
  it("searches names, case-insensitive for Latin", () => {
    expect(filterAndSortProducts(all, categories, { q: "ছাতা" }).map((p) => p.id).sort()).toEqual(["u1", "u2"]);
    expect(filterAndSortProducts(all, categories, { q: "auto" }).map((p) => p.id)).toEqual(["u1"]);
  });
  it("matches search against category name too", () => {
    expect(filterAndSortProducts(all, categories, { q: "আতর" }).map((p) => p.id)).toEqual(["a1"]);
  });
  it("returns nothing for an unknown category", () => {
    expect(filterAndSortProducts(all, categories, { category: "nope" })).toEqual([]);
  });
});


describe("parseProductQuery", () => {
  it("reads valid params", () => {
    expect(parseProductQuery({ category: "attar", min: "100", max: "900", sort: "price_asc", q: " ছাতা " })).toEqual({
      category: "attar", minPrice: 100, maxPrice: 900, sort: "price_asc", q: "ছাতা",
    });
  });
  it("ignores invalid values", () => {
    expect(parseProductQuery({ min: "abc", max: "-5", sort: "random", q: "", category: ["a", "b"] })).toEqual({ category: "a" });
  });
});

describe("toSearchString", () => {
  it("serialises in a stable order and skips empty values", () => {
    expect(toSearchString({ sort: "newest", category: "attar", minPrice: 0 })).toBe("?category=attar&min=0&sort=newest");
    expect(toSearchString({})).toBe("");
  });
});

describe("extra filters", () => {
  const soldOut = product({ id: "s1", name: "স্টক শেষ ছাতা", categoryId: "c2", basePrice: 600, stock: 0, createdAt: "2026-01-15T00:00:00Z" });
  const fan = product({
    id: "f1", name: "মিনি ফ্যান", categoryId: "c2", basePrice: 700, variantType: "color", createdAt: "2026-05-01T00:00:00Z",
    variants: [
      { id: "fv1", productId: "f1", label: "মিন্ট", colorHex: "#9fd8c8", price: 650, compareAtPrice: 1300, stock: 4 },
      { id: "fv2", productId: "f1", label: "সাদা", colorHex: "#ffffff", price: 650, compareAtPrice: 1300, stock: 0 },
    ],
  });
  const list = [...all, soldOut, fan];

  it("keeps only products with stock", () => {
    expect(filterAndSortProducts(list, categories, { inStock: true }).map((p) => p.id)).not.toContain("s1");
  });
  it("keeps only discounted products", () => {
    expect(filterAndSortProducts(list, categories, { onSale: true }).map((p) => p.id).sort()).toEqual(["a1", "f1"]);
  });
  it("filters by variant option label (any of)", () => {
    expect(filterAndSortProducts(list, categories, { options: ["6ml", "মিন্ট"] }).map((p) => p.id).sort()).toEqual(["a1", "f1"]);
  });
  it("sorts by biggest discount first", () => {
    expect(filterAndSortProducts(list, categories, { sort: "discount" }).map((p) => p.id).slice(0, 2)).toEqual(["f1", "a1"]);
  });
  it("computes facets with counts and price bounds", () => {
    const f = getFacets(list, categories);
    expect(f.categories).toEqual([
      { slug: "attar", name: "আতর", count: 1 },
      { slug: "umbrella", name: "ছাতা", count: 4 },
    ]);
    expect(f.price).toEqual({ min: 300, max: 800 });
    expect(f.inStock).toBe(4);
    expect(f.onSale).toBe(2);
    expect(f.sizes.map((o) => o.label)).toEqual(["3ml", "6ml"]);
    expect(f.sizeCategories).toEqual(["আতর"]);
    expect(f.colorCategories).toEqual(["ছাতা"]);
    expect(f.colors).toEqual([
      { label: "মিন্ট", colorHex: "#9fd8c8", count: 1 },
      { label: "সাদা", colorHex: "#ffffff", count: 1 },
    ]);
  });
});

describe("query params for extra filters", () => {
  it("parses stock, sale, options and discount sort", () => {
    expect(parseProductQuery({ stock: "1", sale: "1", opt: "6ml,মিন্ট", sort: "discount" })).toEqual({
      inStock: true, onSale: true, options: ["6ml", "মিন্ট"], sort: "discount",
    });
  });
  it("accepts Bangla digits in price params", () => {
    expect(parseProductQuery({ min: "৫০০" })).toEqual({ minPrice: 500 });
  });
  it("serialises extra filters in a stable order", () => {
    expect(toSearchString({ sort: "discount", options: ["6ml"], onSale: true, inStock: true, category: "attar" })).toBe(
      "?category=attar&stock=1&sale=1&opt=6ml&sort=discount",
    );
  });
});

describe("size facet order", () => {
  it("orders sizes by real quantity across units", () => {
    const honey = product({
      id: "h1", name: "মধু", variantType: "size",
      variants: [
        { id: "a", productId: "h1", label: "1kg", price: 900, stock: 2 },
        { id: "b", productId: "h1", label: "250g", price: 300, stock: 2 },
        { id: "c", productId: "h1", label: "500g", price: 500, stock: 2 },
      ],
    });
    expect(getFacets([honey], categories).sizes.map((s) => s.label)).toEqual(["250g", "500g", "1kg"]);
  });
});
