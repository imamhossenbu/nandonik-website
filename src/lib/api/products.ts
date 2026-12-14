import { CATEGORIES } from "@/data/categories";
import { PRODUCTS } from "@/data/products";
import { filterAndSortProducts, getDisplayPrice, getFacets, type Facets, type ProductQuery } from "@/lib/utils/catalog";
import { delay } from "@/lib/utils/delay";
import type { Product } from "@/types";

export async function getProducts(query: ProductQuery = {}): Promise<Product[]> {
  await delay(400);
  return productsFor(query);
}

/** Synchronous version for pages that filter in the browser (static hosting). */
export function productsFor(query: ProductQuery = {}): Product[] {
  return filterAndSortProducts(PRODUCTS, CATEGORIES, query);
}

export async function getProductBySlug(slug: string): Promise<Product | null> {
  await delay(400);
  return PRODUCTS.find((p) => p.slug === slug) ?? null;
}

export async function getFeaturedProducts(): Promise<Product[]> {
  await delay(400);
  return PRODUCTS.filter((p) => p.isFeatured && getDisplayPrice(p).compareAtPrice);
}

export async function getNewProducts(): Promise<Product[]> {
  await delay(400);
  return filterAndSortProducts(PRODUCTS.filter((p) => p.isNew), CATEGORIES, { sort: "newest" });
}

export async function getRelatedProducts(product: Product, limit = 4): Promise<Product[]> {
  await delay(400);
  return PRODUCTS.filter((p) => p.categoryId === product.categoryId && p.id !== product.id).slice(0, limit);
}

/**
 * Filter-panel data. Category counts cover the search scope only (so every category stays visible);
 * price, stock and option facets also respect the chosen category.
 */
export async function getProductFacets(scope: Pick<ProductQuery, "category" | "q"> = {}): Promise<Facets> {
  await delay(400);
  return facetsFor(scope);
}

/** Synchronous version for pages that filter in the browser (static hosting). */
export function facetsFor(scope: Pick<ProductQuery, "category" | "q"> = {}): Facets {
  const bySearch = filterAndSortProducts(PRODUCTS, CATEGORIES, { q: scope.q });
  const inScope = scope.category ? filterAndSortProducts(bySearch, CATEGORIES, { category: scope.category }) : bySearch;
  return { ...getFacets(inScope, CATEGORIES), categories: getFacets(bySearch, CATEGORIES).categories };
}
