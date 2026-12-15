import "server-only";
import { toCategory, toProduct, type CategoryRow, type ProductRow } from "@/lib/api/rows";
import { offerRuns, salePrice } from "@/lib/utils/offer";
import { searchProducts } from "@/lib/utils/search";
import type { ProductForm, SettingsForm, STOCK_REASONS } from "@/lib/validation/product";
import { adminDb } from "./db";
import { pickProducts, pickStock, type ProductPick } from "./pick";
import { dayRange, PER_PAGE, textFilter } from "./search";

export type OfferState = "running" | "upcoming" | "ended";

export interface AdminOffer {
  state: OfferState;
  kind: "percent" | "amount";
  value: number;
  starts: string;
  ends: string;
  countdown: boolean;
}

export interface AdminProduct {
  id: string;
  slug: string;
  name: string;
  image: string;
  categoryId: string;
  category: string;
  /** The lowest regular price, and what it is right now. */
  price: number;
  priceNow: number;
  stock: number;
  /** Something in it is at or under the warning level, but not everything is gone. */
  low: boolean;
  variants: number;
  visible: boolean;
  offer: AdminOffer | null;
}

export interface AdminCategory {
  id: string;
  name: string;
  slug: string;
  image: string;
  visible: boolean;
  products: number;
}

function toOffer(r: ProductRow, now: number): AdminOffer | null {
  if (!r.offer_kind) return null;
  const state = offerRuns(r, now) ? "running" : now < Date.parse(r.offer_starts!) ? "upcoming" : "ended";
  return { state, kind: r.offer_kind, value: r.offer_value!, starts: r.offer_starts!, ends: r.offer_ends!, countdown: r.offer_countdown };
}

async function loadProducts() {
  const db = await adminDb();
  const [p, c] = await Promise.all([
    db.from("products").select("*, product_variants (*)").order("created_at", { ascending: false }).limit(1000),
    db.from("categories").select("*").order("position").order("created_at"),
  ]);
  const error = p.error ?? c.error;
  if (error) throw new Error(`products: ${error.message}`);
  return { rows: p.data as ProductRow[], categories: c.data as CategoryRow[], now: Date.now() };
}

function toAdminProduct(r: ProductRow, categories: CategoryRow[], now: number): AdminProduct {
  const vs = r.product_variants;
  const price = vs.length ? Math.min(...vs.map((v) => v.price)) : r.base_price;
  return {
    id: r.id,
    slug: r.slug,
    name: r.name,
    image: r.images[0] ?? "",
    categoryId: r.category_id,
    category: categories.find((c) => c.id === r.category_id)?.name ?? "",
    price,
    priceNow: salePrice(price, r, now),
    stock: vs.length ? vs.reduce((n, v) => n + v.stock, 0) : r.stock,
    low: vs.length ? vs.some((v) => v.stock <= r.low_at) && vs.some((v) => v.stock > 0) : r.stock > 0 && r.stock <= r.low_at,
    variants: vs.length,
    visible: r.is_visible,
    offer: toOffer(r, now),
  };
}

export type ProductView = "all" | "visible" | "hidden";

/** Search also understands "modhu" for মধু, like the shop. */
export async function listProducts({ q, view, page, ...pick }: ProductPick & { q: string; view: ProductView; page: number }) {
  const { rows, categories, now } = await loadProducts();
  let found = rows;
  if (q.trim()) {
    const ids = new Set(searchProducts(rows.map((r) => toProduct(r, now)), categories.map(toCategory), q).map((p) => p.id));
    found = rows.filter((r) => ids.has(r.id) || r.slug.includes(q.trim().toLowerCase()));
  }
  const list = pickProducts(found.map((r) => toAdminProduct(r, categories, now)), pick);
  const counts = { all: list.length, visible: list.filter((p) => p.visible).length, hidden: list.filter((p) => !p.visible).length };
  const shown = view === "all" ? list : list.filter((p) => p.visible === (view === "visible"));
  return {
    counts,
    categories: categories.map((c) => ({ id: c.id, name: c.name })),
    rows: shown.slice((page - 1) * PER_PAGE, page * PER_PAGE),
  };
}

export async function listAllProducts(): Promise<AdminProduct[]> {
  const { rows, categories, now } = await loadProducts();
  return rows.map((r) => toAdminProduct(r, categories, now));
}

const text = (n: number | null) => (n === null ? "" : String(n));

export async function getProductForm(id: string): Promise<{ form: ProductForm; offer: AdminOffer | null } | null> {
  const db = await adminDb();
  const { data, error } = await db.from("products").select("*, product_variants (*)").eq("id", id).maybeSingle();
  if (error) throw new Error(`product: ${error.message}`);
  if (!data) return null;
  const r = data as ProductRow;
  return {
    offer: toOffer(r, Date.now()),
    form: {
      id: r.id, newId: null, version: r.updated_at, name: r.name, slug: r.slug, categoryId: r.category_id, description: r.description, images: r.images,
      variantType: r.product_variants.length ? (r.variant_type as "size" | "color" | "both") : null,
      basePrice: text(r.base_price), compareAtPrice: text(r.compare_at_price), stock: r.product_variants.length ? "" : text(r.stock), seenStock: r.stock, lowAt: text(r.low_at),
      isFeatured: r.is_featured, isNew: r.is_new, isVisible: r.is_visible,
      variants: [...r.product_variants].sort((a, b) => a.position - b.position).map((v) => ({
        id: v.id, ...(r.variant_type === "both" ? { color: v.color ?? "", size: v.size ?? "" } : r.variant_type === "color" ? { color: v.label, size: "" } : { color: "", size: v.label }), colorHex: v.color_hex, price: text(v.price), compareAtPrice: text(v.compare_at_price), stock: text(v.stock), seenStock: v.stock, image: v.image,
      })),
    },
  };
}

export async function listCategories(): Promise<AdminCategory[]> {
  const db = await adminDb();
  const { data, error } = await db.from("categories").select("*, products (count)").order("position").order("created_at");
  if (error) throw new Error(`categories: ${error.message}`);
  return (data as (CategoryRow & { products: { count: number }[] })[]).map((c) => ({ id: c.id, name: c.name, slug: c.slug, image: c.image, visible: c.is_visible, products: c.products[0]?.count ?? 0 }));
}

export async function getSettingsForm(): Promise<SettingsForm> {
  const db = await adminDb();
  const [s, p] = await Promise.all([db.from("store_settings").select("*").single(), db.from("private_settings").select("alert_email").single()]);
  const error = s.error ?? p.error;
  if (error) throw new Error(`settings: ${error.message}`);
  const d = s.data!;
  return { phone: d.phone, email: d.email, address: d.address, whatsapp: d.whatsapp, facebookPage: d.facebook_page, inside: String(d.delivery_inside), outside: String(d.delivery_outside), alertEmail: p.data!.alert_email };
}

// Inventory -------------------------------------------------------------------

export interface StockRow {
  productId: string;
  variantId: string | null;
  name: string;
  label: string | null;
  image: string;
  category: string;
  stock: number;
  lowAt: number;
  price: number;
  visible: boolean;
  /** Units ordered in the last 30 days, without cancelled orders. */
  sold: number;
}

export type StockView = "all" | "low" | "out";

export async function getInventory({ q, view, page, category, sort }: { q: string; view: StockView; page: number; category: string; sort: string }) {
  const db = await adminDb();
  const { data, error } = await db.rpc("inventory");
  if (error) throw new Error(`inventory: ${error.message}`);
  const all = data as StockRow[];
  const low = (r: StockRow) => r.stock > 0 && r.stock <= r.lowAt;
  const words = q.trim().toLowerCase().split(/\s+/).filter(Boolean);
  const found = pickStock(all, { category, sort }).filter((r) => words.every((w) => `${r.name} ${r.label ?? ""} ${r.category}`.toLowerCase().includes(w)));
  const counts = { all: found.length, low: found.filter(low).length, out: found.filter((r) => r.stock === 0).length };
  const shown = view === "low" ? found.filter(low) : view === "out" ? found.filter((r) => r.stock === 0) : found;
  if (view !== "all" && !sort) shown.sort((a, b) => a.stock - b.stock || b.sold - a.sold);
  return {
    counts,
    categories: [...new Set(all.map((r) => r.category))],
    rows: shown.slice((page - 1) * PER_PAGE, page * PER_PAGE),
    units: all.reduce((n, r) => n + r.stock, 0),
    value: all.reduce((n, r) => n + r.stock * r.price, 0),
    lowTotal: all.filter(low).length,
    outTotal: all.filter((r) => r.stock === 0).length,
  };
}

export type MoveReason = "new" | "order" | "cancel" | "edit" | keyof typeof STOCK_REASONS;

export interface StockMove {
  id: number;
  productId: string;
  name: string;
  label: string | null;
  delta: number;
  after: number;
  reason: MoveReason;
  note: string;
  orderNumber: string | null;
  at: string;
}

export async function listMoves({ product, reason, q, from, to, page }: { product: string; reason: string; q: string; from: string; to: string; page: number }): Promise<{ rows: StockMove[]; total: number }> {
  const db = await adminDb();
  let query = db.from("stock_moves").select("*", { count: "exact" });
  if (product) query = query.eq("product_id", product);
  if (reason) query = query.eq("reason", reason);
  if (q.trim()) query = query.or(textFilter(["name", "label", "note", "order_number"], q));
  const days = dayRange(from, to);
  if (days.from) query = query.gte("at", days.from);
  if (days.to) query = query.lte("at", days.to);
  const { data, error, count } = await query.order("id", { ascending: false }).range((page - 1) * PER_PAGE, page * PER_PAGE - 1);
  // A page past the end is an empty page, not a failure.
  if (error && error.code !== "PGRST103") throw new Error(`stock history: ${error.message}`);
  return {
    total: count ?? 0,
    rows: (data ?? []).map((m) => ({ id: m.id, productId: m.product_id, name: m.name, label: m.label, delta: m.delta, after: m.stock_after, reason: m.reason, note: m.note, orderNumber: m.order_number, at: m.at })),
  };
}
