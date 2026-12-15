import type { Category, Order, Product } from "@/types";

const kept = (orders: Order[]) => orders.filter((o) => o.status !== "cancelled");
const qtyOf = (o: Order) => o.items.reduce((n, i) => n + i.qty, 0);
export const isActiveStatus = (s: Order["status"]) => s === "pending" || s === "confirmed" || s === "shipped";

export interface OrderStats {
  count: number;
  /** Total of non-cancelled orders. */
  spent: number;
  active: number;
  /** Items bought in non-cancelled orders. */
  items: number;
}

export function getOrderStats(orders: Order[]): OrderStats {
  return {
    count: orders.length,
    spent: kept(orders).reduce((n, o) => n + o.total, 0),
    active: orders.filter((o) => isActiveStatus(o.status)).length,
    items: kept(orders).reduce((n, o) => n + qtyOf(o), 0),
  };
}

const MONTHS_SHORT = ["জানু", "ফেব্রু", "মার্চ", "এপ্রি", "মে", "জুন", "জুলাই", "আগ", "সেপ্টে", "অক্টো", "নভে", "ডিসে"];

/** Dhaka calendar month key, e.g. "2026-12". */
function monthKey(d: Date): string {
  const p = Object.fromEntries(new Intl.DateTimeFormat("en-US", { timeZone: "Asia/Dhaka", year: "numeric", month: "numeric" }).formatToParts(d).map((x) => [x.type, x.value]));
  return `${p.year}-${String(p.month).padStart(2, "0")}`;
}

/** Spending per month for the last `months` months (Dhaka time), oldest first. Cancelled orders excluded. */
export function monthlySpending(orders: Order[], now: Date, months = 6): { key: string; label: string; total: number }[] {
  const [y, m] = monthKey(now).split("-").map(Number);
  const out: { key: string; label: string; total: number }[] = [];
  for (let i = months - 1; i >= 0; i--) {
    const idx = (m - 1 - i + 1200) % 12;
    const year = y + Math.floor((m - 1 - i) / 12);
    const key = `${year}-${String(idx + 1).padStart(2, "0")}`;
    out.push({ key, label: MONTHS_SHORT[idx], total: 0 });
  }
  const byKey = new Map(out.map((x) => [x.key, x]));
  for (const o of kept(orders)) {
    const slot = byKey.get(monthKey(new Date(o.createdAt)));
    if (slot) slot.total += o.total;
  }
  return out;
}

/** Items bought per category (non-cancelled orders), largest first. */
export function categoryBreakdown(orders: Order[], { products, categories }: { products: Product[]; categories: Category[] }): { slug: string; name: string; qty: number }[] {
  const categoryOfProduct = new Map(products.map((p) => [p.id, p.categoryId]));
  const categoryName = new Map(categories.map((c) => [c.id, c]));
  const counts = new Map<string, number>();
  for (const o of kept(orders)) for (const i of o.items) {
    const cat = categoryOfProduct.get(i.productId);
    if (cat) counts.set(cat, (counts.get(cat) ?? 0) + i.qty);
  }
  return [...counts.entries()]
    .map(([id, qty]) => ({ slug: categoryName.get(id)?.slug ?? id, name: categoryName.get(id)?.name ?? id, qty }))
    .sort((a, b) => b.qty - a.qty);
}

export interface SavedAddress {
  key: string;
  district: string;
  upazila?: string;
  address: string;
  lastUsed: string;
  timesUsed: number;
}

/** Distinct delivery addresses from past orders, most recently used first. */
export function savedAddresses(orders: Order[]): SavedAddress[] {
  const map = new Map<string, SavedAddress>();
  for (const o of [...orders].sort((a, b) => b.createdAt.localeCompare(a.createdAt))) {
    const key = [o.district, o.upazila ?? "", o.address.trim()].join("|");
    const hit = map.get(key);
    if (hit) hit.timesUsed += 1;
    else map.set(key, { key, district: o.district, upazila: o.upazila, address: o.address.trim(), lastUsed: o.createdAt, timesUsed: 1 });
  }
  return [...map.values()];
}
