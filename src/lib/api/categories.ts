import { CATEGORIES } from "@/data/categories";
import { delay } from "@/lib/utils/delay";
import type { Category } from "@/types";

export async function getCategories(): Promise<Category[]> {
  await delay(400);
  return CATEGORIES;
}

export async function getCategoryBySlug(slug: string): Promise<Category | null> {
  await delay(400);
  return CATEGORIES.find((c) => c.slug === slug) ?? null;
}
