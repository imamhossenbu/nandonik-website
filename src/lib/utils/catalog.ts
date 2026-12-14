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
