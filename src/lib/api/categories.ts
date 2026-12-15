import type { Category } from "@/types";
import { getCatalog } from "./catalog";

export async function getCategories(): Promise<Category[]> {
  return (await getCatalog()).categories;
}

export async function getCategoryBySlug(slug: string): Promise<Category | null> {
  return (await getCategories()).find((c) => c.slug === slug) ?? null;
}
