import { CATEGORIES } from "@/data/categories";
import { PRODUCTS } from "@/data/products";
import { searchCategories, searchProducts } from "@/lib/utils/search";
import type { Category, Product } from "@/types";

export interface Suggestions {
  products: Product[];
  categories: Category[];
  total: number;
}

/**
 * Instant suggestions for the header search box. Phase 1 searches the bundled catalogue
 * synchronously (no artificial delay, it runs on every keystroke); phase 2 swaps in a Supabase RPC.
 */
export function getSearchSuggestions(q: string, limit = 6): Suggestions {
  const products = searchProducts(PRODUCTS, CATEGORIES, q);
  return { products: products.slice(0, limit), categories: searchCategories(CATEGORIES, q), total: products.length };
}

export const POPULAR_SEARCHES = ["আতর", "মধু", "ছাতা", "মিনি ফ্যান"];
