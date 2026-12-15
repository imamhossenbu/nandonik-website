import { filterAndSortProducts, getDisplayPrice } from "@/lib/utils/catalog";
import type { Product } from "@/types";
import { getCatalog } from "./catalog";

export async function getProducts(): Promise<Product[]> {
  return (await getCatalog()).products;
}

export async function getProductBySlug(slug: string): Promise<Product | null> {
  return (await getProducts()).find((p) => p.slug === slug) ?? null;
}

export async function getFeaturedProducts(): Promise<Product[]> {
  return (await getProducts()).filter((p) => p.isFeatured && getDisplayPrice(p).compareAtPrice);
}

export async function getNewProducts(): Promise<Product[]> {
  const { products, categories } = await getCatalog();
  return filterAndSortProducts(products.filter((p) => p.isNew), categories, { sort: "newest" });
}

export async function getRelatedProducts(product: Product, limit = 4): Promise<Product[]> {
  return (await getProducts()).filter((p) => p.categoryId === product.categoryId && p.id !== product.id).slice(0, limit);
}
