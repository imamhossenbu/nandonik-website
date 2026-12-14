import { CATEGORIES } from "@/data/categories";
import { PRODUCTS } from "@/data/products";
import { filterAndSortProducts, getDisplayPrice, getFacets, type Facets, type ProductQuery } from "@/lib/utils/catalog";
import { delay } from "@/lib/utils/delay";
import type { Product } from "@/types";

export async function getProducts(query: ProductQuery = {}): Promise<Product[]> {
  await delay(400);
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

/** Filter-panel counts for the products in scope (category and search only, other filters ignored). */
export async function getProductFacets(scope: Pick<ProductQuery, "category" | "q"> = {}): Promise<Facets> {
  await delay(400);
  const inScope = filterAndSortProducts(PRODUCTS, CATEGORIES, { category: scope.category, q: scope.q });
  return getFacets(inScope, CATEGORIES);
}
