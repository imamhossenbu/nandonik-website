import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { publicClient } from "@/lib/supabase/public";
import type { Category, Product, StoreSettings } from "@/types";
import { toCategory, toProduct, toSettings, type CategoryRow, type ProductRow, type SettingsRow } from "./rows";

export interface Catalog {
  products: Product[];
  categories: Category[];
}

/** Everything on sale. Cached until an order or an admin change refreshes the "catalog" tag. */
export async function getCatalog(): Promise<Catalog> {
  "use cache";
  cacheTag("catalog");
  cacheLife("hours");
  const db = publicClient();
  const [categories, products] = await Promise.all([
    db.from("categories").select("*").eq("is_visible", true).order("position").order("created_at"),
    db.from("products").select("*, product_variants (*)").eq("is_visible", true).order("created_at", { ascending: false }).limit(1000),
  ]);
  const error = categories.error ?? products.error;
  if (error) throw new Error(`catalog: ${error.message}`);
  const shown = new Set((categories.data as CategoryRow[]).map((c) => c.id));
  return {
    categories: (categories.data as CategoryRow[]).map(toCategory),
    products: (products.data as ProductRow[]).filter((p) => shown.has(p.category_id)).map(toProduct),
  };
}

export async function getSettings(): Promise<StoreSettings> {
  "use cache";
  cacheTag("settings");
  cacheLife("hours");
  const { data, error } = await publicClient().from("store_settings").select("*").single();
  if (error) throw new Error(`settings: ${error.message}`);
  return toSettings(data as SettingsRow);
}
