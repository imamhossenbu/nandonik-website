import type { Category, Product } from "@/types";

export type SortKey = "newest" | "price_asc" | "price_desc";

export interface ProductQuery {
  /** Category slug. */
  category?: string;
  minPrice?: number;
  maxPrice?: number;
  sort?: SortKey;
  q?: string;
}

export function getDisplayPrice(p: Product): { price: number; compareAtPrice?: number } {
  if (p.variants.length === 0) return { price: p.basePrice, compareAtPrice: p.compareAtPrice };
  const cheapest = p.variants.reduce((min, v) => (v.price < min.price ? v : min));
  return { price: cheapest.price, compareAtPrice: cheapest.compareAtPrice };
}

export function getTotalStock(p: Product): number {
  return p.variants.length === 0 ? p.stock : p.variants.reduce((sum, v) => sum + v.stock, 0);
}

export function filterAndSortProducts(products: Product[], categories: Category[], query: ProductQuery): Product[] {
  const categoryById = new Map(categories.map((c) => [c.id, c]));
  let result = products;

  if (query.category) {
    const cat = categories.find((c) => c.slug === query.category);
    result = cat ? result.filter((p) => p.categoryId === cat.id) : [];
  }

  if (query.minPrice !== undefined) result = result.filter((p) => getDisplayPrice(p).price >= query.minPrice!);
  if (query.maxPrice !== undefined) result = result.filter((p) => getDisplayPrice(p).price <= query.maxPrice!);

  const q = query.q?.trim().toLowerCase();
  if (q) {
    result = result.filter((p) => {
      const haystack = `${p.name} ${categoryById.get(p.categoryId)?.name ?? ""}`.toLowerCase();
      return haystack.includes(q);
    });
  }

  const sorted = [...result];
  switch (query.sort ?? "newest") {
    case "price_asc":
      sorted.sort((a, b) => getDisplayPrice(a).price - getDisplayPrice(b).price);
      break;
    case "price_desc":
      sorted.sort((a, b) => getDisplayPrice(b).price - getDisplayPrice(a).price);
      break;
    default:
      sorted.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  }
  return sorted;
}

const SORT_KEYS: SortKey[] = ["newest", "price_asc", "price_desc"];

type RawParams = Record<string, string | string[] | undefined>;

const first = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v);

function nonNegativeInt(v: string | undefined): number | undefined {
  if (v === undefined || v.trim() === "") return undefined;
  const n = Number(v);
  return Number.isFinite(n) && n >= 0 ? Math.floor(n) : undefined;
}

/** Reads shop URL params (`category`, `min`, `max`, `sort`, `q`) into a ProductQuery, dropping invalid values. */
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
  return query;
}

/** Inverse of parseProductQuery, with a stable key order. Returns "" when empty. */
export function toSearchString(query: ProductQuery): string {
  const sp = new URLSearchParams();
  if (query.q) sp.set("q", query.q);
  if (query.category) sp.set("category", query.category);
  if (query.minPrice !== undefined) sp.set("min", String(query.minPrice));
  if (query.maxPrice !== undefined) sp.set("max", String(query.maxPrice));
  if (query.sort) sp.set("sort", query.sort);
  const s = sp.toString();
  return s ? `?${s}` : "";
}
