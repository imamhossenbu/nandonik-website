import { searchCategories, searchProducts } from "@/lib/utils/search";
import type { Category, Product } from "@/types";

export interface Suggestions {
  products: Product[];
  categories: Category[];
  total: number;
}

/** Instant suggestions for the search box. Runs in the browser on every keystroke, over the loaded catalogue. */
export function getSearchSuggestions({ products, categories }: { products: Product[]; categories: Category[] }, q: string, limit = 6): Suggestions {
  const found = searchProducts(products, categories, q);
  return { products: found.slice(0, limit), categories: searchCategories(categories, q), total: found.length };
}

export const POPULAR_SEARCHES = ["আতর", "মধু", "ছাতা", "মিনি ফ্যান"];
