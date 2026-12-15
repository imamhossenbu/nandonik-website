import { discountPercent, formatNumber } from "./format";
import { searchProducts } from "./search";
import { colorOf, shopColors, shopSizes, sizeOf } from "./variants";
import type { Category, Product } from "@/types";

export type SortKey = "newest" | "price_asc" | "price_desc" | "discount";

export interface ProductQuery {
  /** Category slug. */
  category?: string;
  minPrice?: number;
  maxPrice?: number;
  sort?: SortKey;
  q?: string;
  /** Only products with stock left. */
  inStock?: boolean;
  /** Only products with a compare-at price above the selling price. */
  onSale?: boolean;
  /** Variant labels (sizes or colours); a product matches if any variant has one of them. */
  options?: string[];
}

export function getDisplayPrice(p: Product): { price: number; compareAtPrice?: number } {
  if (p.variants.length === 0) return { price: p.basePrice, compareAtPrice: p.compareAtPrice };
  const cheapest = p.variants.reduce((min, v) => (v.price < min.price ? v : min));
  return { price: cheapest.price, compareAtPrice: cheapest.compareAtPrice };
}

export function getTotalStock(p: Product): number {
  return p.variants.length === 0 ? p.stock : p.variants.reduce((sum, v) => sum + v.stock, 0);
}

/** Biggest percent off across the product's variants (or its base price). 0 when not discounted. */
export function getMaxDiscount(p: Product): number {
  const pairs = p.variants.length === 0 ? [{ price: p.basePrice, compareAtPrice: p.compareAtPrice }] : p.variants;
  return pairs.reduce((best, v) => {
    if (!v.compareAtPrice || v.compareAtPrice <= v.price) return best;
    return Math.max(best, Math.round(((v.compareAtPrice - v.price) / v.compareAtPrice) * 100));
  }, 0);
}

/** The discount of the price on show; "up to" when only another variant is reduced more. */
export function discountBadge(p: Product): string | null {
  const max = getMaxDiscount(p);
  if (max === 0) return null;
  const { price, compareAtPrice } = getDisplayPrice(p);
  return discountPercent(price, compareAtPrice) === max ? `-${formatNumber(max)}%` : `${formatNumber(max)}% পর্যন্ত ছাড়`;
}

export function filterAndSortProducts(products: Product[], categories: Category[], query: ProductQuery): Product[] {
  let result = products;

  if (query.category) {
    const cat = categories.find((c) => c.slug === query.category);
    result = cat ? result.filter((p) => p.categoryId === cat.id) : [];
  }

  if (query.minPrice !== undefined) result = result.filter((p) => getDisplayPrice(p).price >= query.minPrice!);
  if (query.maxPrice !== undefined) result = result.filter((p) => getDisplayPrice(p).price <= query.maxPrice!);

  if (query.inStock) result = result.filter((p) => getTotalStock(p) > 0);
  if (query.onSale) result = result.filter((p) => getMaxDiscount(p) > 0);
  if (query.options?.length) {
    const wanted = new Set(query.options);
    // On a product with both, "কালো" and "M" mean a black one in M, not anything black or anything in M.
    const asked = (names: string[]) => names.some((n) => wanted.has(n));
    const anyColor = products.some((p) => asked(shopColors(p).map((c) => c.name)));
    const anySize = products.some((p) => asked(shopSizes(p)));
    const fits = (p: Product, v: Product["variants"][number]) =>
      p.variantType === "both" ? (anyColor || anySize) && (!anyColor || wanted.has(colorOf(p, v) ?? "")) && (!anySize || wanted.has(sizeOf(p, v) ?? "")) : wanted.has(v.label);
    result = result.filter((p) => p.variants.some((v) => fits(p, v)));
  }

  if (query.q?.trim()) {
    // Bangla, English or Banglish ("modhu") — see utils/search.
    const hits = new Set(searchProducts(result, categories, query.q).map((p) => p.id));
    result = result.filter((p) => hits.has(p.id));
  }

  const sorted = [...result];
  switch (query.sort ?? "newest") {
    case "price_asc":
      sorted.sort((a, b) => getDisplayPrice(a).price - getDisplayPrice(b).price);
      break;
    case "price_desc":
      sorted.sort((a, b) => getDisplayPrice(b).price - getDisplayPrice(a).price);
      break;
    case "discount":
      sorted.sort((a, b) => getMaxDiscount(b) - getMaxDiscount(a) || b.createdAt.localeCompare(a.createdAt));
      break;
    default:
      sorted.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  }
  return sorted;
}

export interface Facets {
  categories: { slug: string; name: string; count: number }[];
  price: { min: number; max: number } | null;
  /** Every price in the list, for the hill over the price slider. */
  prices: number[];
  inStock: number;
  onSale: number;
  sizes: { label: string; count: number }[];
  /** Names of the categories whose products have sizes (shown in the filter title). */
  sizeCategories: string[];
  colors: { label: string; colorHex?: string; count: number }[];
  colorCategories: string[];
}

/** Counts for the filter panel, computed over the products in scope (category/search). */
export function getFacets(products: Product[], categories: Category[]): Facets {
  const prices = products.map((p) => getDisplayPrice(p).price);
  const sizes = new Map<string, number>();
  const colors = new Map<string, { label: string; colorHex?: string; count: number }>();
  for (const p of products) {
    for (const size of shopSizes(p)) sizes.set(size, (sizes.get(size) ?? 0) + 1);
    for (const { name, hex } of shopColors(p)) {
      const c = colors.get(name) ?? { label: name, colorHex: hex, count: 0 };
      c.count += 1;
      colors.set(name, c);
    }
  }
  // "250g" < "500g" < "1kg"; "3ml" < "12ml"; "S" < "M" < "XL"
  const letters = ["XS", "S", "M", "L", "XL", "XXL", "2XL", "XXXL", "3XL", "4XL", "5XL"];
  const sizeValue = (l: string) => letters.includes(l.trim().toUpperCase()) ? letters.indexOf(l.trim().toUpperCase()) - letters.length : (parseFloat(l) || 0) * (/kg|l$/i.test(l.trim()) && !/ml$/i.test(l.trim()) ? 1000 : 1);
  const categoriesWith = (type: "size" | "color") =>
    categories.filter((c) => products.some((p) => p.categoryId === c.id && (p.variantType === type || p.variantType === "both") && p.variants.length > 0)).map((c) => c.name);
  return {
    categories: categories
      .map((c) => ({ slug: c.slug, name: c.name, count: products.filter((p) => p.categoryId === c.id).length }))
      .filter((c) => c.count > 0),
    prices,
    price: prices.length ? { min: Math.min(...prices), max: Math.max(...prices) } : null,
    inStock: products.filter((p) => getTotalStock(p) > 0).length,
    onSale: products.filter((p) => getMaxDiscount(p) > 0).length,
    sizes: [...sizes].map(([label, count]) => ({ label, count })).sort((a, b) => sizeValue(a.label) - sizeValue(b.label)),
    sizeCategories: categoriesWith("size"),
    colors: [...colors.values()],
    colorCategories: categoriesWith("color"),
  };
}

const SORT_KEYS: SortKey[] = ["newest", "price_asc", "price_desc", "discount"];

const BANGLA_DIGITS = "০১২৩৪৫৬৭৮৯";
/** Accepts digits typed on a Bangla keyboard. */
export const toLatinDigits = (v: string) => v.replace(/[০-৯]/g, (d) => String(BANGLA_DIGITS.indexOf(d)));

type RawParams = Record<string, string | string[] | undefined>;

const first = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v);

function nonNegativeInt(v: string | undefined): number | undefined {
  if (v === undefined || v.trim() === "") return undefined;
  const n = Number(toLatinDigits(v.trim()));
  return Number.isFinite(n) && n >= 0 ? Math.floor(n) : undefined;
}

/** Reads shop URL params (`category`, `min`, `max`, `stock`, `sale`, `opt`, `sort`, `q`) into a ProductQuery, dropping invalid values. */
export function parseProductQuery(params: RawParams): ProductQuery {
  const query: ProductQuery = {};
  const category = first(params.category)?.trim();
  if (category) query.category = category;
  const min = nonNegativeInt(first(params.min));
  if (min !== undefined) query.minPrice = min;
  const max = nonNegativeInt(first(params.max));
  if (max !== undefined) query.maxPrice = max;
  const sort = first(params.sort) as SortKey | undefined;
  if (sort && SORT_KEYS.includes(sort)) query.sort = sort;
  const q = first(params.q)?.trim();
  if (q) query.q = q;
  if (first(params.stock) === "1") query.inStock = true;
  if (first(params.sale) === "1") query.onSale = true;
  const opt = first(params.opt)
    ?.split(",")
    .map((o) => o.trim())
    .filter(Boolean);
  if (opt?.length) query.options = opt;
  return query;
}

/** Inverse of parseProductQuery, with a stable key order. Returns "" when empty. */
export function toSearchString(query: ProductQuery): string {
  const sp = new URLSearchParams();
  if (query.q) sp.set("q", query.q);
  if (query.category) sp.set("category", query.category);
  if (query.minPrice !== undefined) sp.set("min", String(query.minPrice));
  if (query.maxPrice !== undefined) sp.set("max", String(query.maxPrice));
  if (query.inStock) sp.set("stock", "1");
  if (query.onSale) sp.set("sale", "1");
  if (query.options?.length) sp.set("opt", query.options.join(","));
  if (query.sort) sp.set("sort", query.sort);
  const s = sp.toString();
  return s ? `?${s}` : "";
}
