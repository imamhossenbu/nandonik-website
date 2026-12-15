import { filterAndSortProducts, getFacets, type Facets, type ProductQuery } from "@/lib/utils/catalog";
import type { Category, Product } from "@/types";

interface Catalog {
  products: Product[];
  categories: Category[];
}

/** Products for a listing page. Runs in the browser, so filters respond at once. */
export const productsFor = ({ products, categories }: Catalog, query: ProductQuery = {}): Product[] => filterAndSortProducts(products, categories, query);

/**
 * Filter-panel data. Category counts cover the search scope only (so every category stays visible);
 * price, stock and option facets also respect the chosen category.
 */
export function facetsFor({ products, categories }: Catalog, scope: Pick<ProductQuery, "category" | "q"> = {}): Facets {
  const bySearch = filterAndSortProducts(products, categories, { q: scope.q });
  const inScope = scope.category ? filterAndSortProducts(bySearch, categories, { category: scope.category }) : bySearch;
  return { ...getFacets(inScope, categories), categories: getFacets(bySearch, categories).categories };
}
