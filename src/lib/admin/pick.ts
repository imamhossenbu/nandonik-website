import type { AdminProduct, StockRow } from "./catalog";

type Order<T> = Record<string, (a: T, b: T) => number>;
const sorted = <T>(list: T[], orders: Order<T>, by: string) => (Object.hasOwn(orders, by) ? [...list].sort(orders[by]) : list);

const PRODUCT_ORDER: Order<AdminProduct> = {
  name: (a, b) => a.name.localeCompare(b.name, "bn"),
  cheap: (a, b) => a.priceNow - b.priceNow,
  dear: (a, b) => b.priceNow - a.priceNow,
  stock: (a, b) => a.stock - b.stock,
};

export interface ProductPick {
  category: string;
  stock: string;
  offer: string;
  sort: string;
}

/** Without a known sort the list keeps its order: newest first. */
export function pickProducts(list: AdminProduct[], f: ProductPick): AdminProduct[] {
  const inOffer = (p: AdminProduct) => p.offer !== null && p.offer.state !== "ended";
  const found = list.filter(
    (p) =>
      (!f.category || p.categoryId === f.category) &&
      (f.stock === "out" ? p.stock === 0 : f.stock === "low" ? p.low : f.stock === "in" ? p.stock > 0 : true) &&
      (f.offer === "yes" ? inOffer(p) : f.offer === "no" ? !inOffer(p) : true),
  );
  return sorted(found, PRODUCT_ORDER, f.sort);
}

const STOCK_ORDER: Order<StockRow> = {
  few: (a, b) => a.stock - b.stock || b.sold - a.sold,
  many: (a, b) => b.stock - a.stock,
  sold: (a, b) => b.sold - a.sold || a.stock - b.stock,
  name: (a, b) => a.name.localeCompare(b.name, "bn"),
};

export const pickStock = (rows: StockRow[], f: { category: string; sort: string }) => sorted(rows.filter((r) => !f.category || r.category === f.category), STOCK_ORDER, f.sort);
