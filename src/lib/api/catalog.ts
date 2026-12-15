import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { publicClient } from "@/lib/supabase/public";
import { nextOfferChange } from "@/lib/utils/offer";
import type { Category, Product, StoreSettings } from "@/types";
import { toCategory, toProduct, toSettings, type CategoryRow, type ProductRow, type SettingsRow } from "./rows";

export interface Catalog {
  products: Product[];
  categories: Category[];
  /** When an offer next starts or ends; the prices above hold until then. */
  changesAt: string | null;
}

/** Everything on sale. Cached until an order or an admin change refreshes the "catalog" tag, or an offer starts or ends. */
export async function getCatalog(): Promise<Catalog> {
  "use cache";
  cacheTag("catalog");
  const db = publicClient();
  const [categories, products] = await Promise.all([
    db.from("categories").select("*").eq("is_visible", true).order("position").order("created_at"),
    db.from("products").select("*, product_variants (*)").eq("is_visible", true).order("created_at", { ascending: false }).limit(1000),
  ]);
  const error = categories.error ?? products.error;
  if (error) throw new Error(`catalog: ${error.message}`);
  const shown = new Set((categories.data as CategoryRow[]).map((c) => c.id));
  const rows = (products.data as ProductRow[]).filter((p) => shown.has(p.category_id));
  const now = Date.now();
  const change = nextOfferChange(rows, now);
  if (change === null) cacheLife("hours");
  else {
    const left = Math.max(1, Math.ceil((change - now) / 1000));
    cacheLife({ stale: Math.min(300, Math.max(30, left)), revalidate: Math.min(3600, left), expire: 86_400 });
  }
  return {
    changesAt: change === null ? null : new Date(change).toISOString(),
    categories: (categories.data as CategoryRow[]).map(toCategory),
    products: rows.map((r) => toProduct(r, now)),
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
