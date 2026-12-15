import "server-only";
import { adminDb } from "./db";

export const RANGES = { today: { label: "আজ", days: 1 }, "7d": { label: "7 দিন", days: 7 }, "30d": { label: "30 দিন", days: 30 } } as const;
export type Range = keyof typeof RANGES;
export const toRange = (raw: unknown): Range => (typeof raw === "string" && Object.hasOwn(RANGES, raw) ? (raw as Range) : "7d");

export interface SeriesPoint {
  /** "2026-12-15", or the hour "00"–"23" when one day is shown. */
  key: string;
  total: number;
  orders: number;
}

export interface DashboardStats {
  sales: number;
  orders: number;
  previousSales: number;
  previousOrders: number;
  pending: number;
  unread: number;
  series: SeriesPoint[];
  best: { productId: string; name: string; image: string; qty: number; sales: number }[];
  low: { productId: string; name: string; label: string | null; image: string; stock: number }[];
  lowCount: number;
}

export async function getDashboard(range: Range): Promise<DashboardStats> {
  const { data, error } = await (await adminDb()).rpc("admin_stats", { p_days: RANGES[range].days });
  if (error) throw new Error(`admin_stats: ${error.message}`);
  return data;
}

export interface OrderLine {
  id: string;
  orderNumber: string;
  customerName: string;
  phone: string;
  district: string;
  total: number;
  status: string;
  createdAt: string;
}

export async function getLatestOrders(): Promise<OrderLine[]> {
  const { data, error } = await (await adminDb()).from("orders").select("id, order_number, customer_name, phone, district, total, status, created_at").order("created_at", { ascending: false }).limit(8);
  if (error) throw new Error(`latest orders: ${error.message}`);
  return data.map((o) => ({ id: o.id, orderNumber: o.order_number, customerName: o.customer_name, phone: o.phone, district: o.district, total: o.total, status: o.status, createdAt: o.created_at }));
}

/** Numbers beside the menu. */
export async function getBadges(): Promise<{ pending: number; unread: number; reviews: number }> {
  const db = await adminDb();
  const [orders, messages, reviews] = await Promise.all([
    db.from("orders").select("id", { count: "exact", head: true }).eq("status", "pending"),
    db.from("contact_messages").select("id", { count: "exact", head: true }).eq("is_read", false),
    db.from("reviews").select("id", { count: "exact", head: true }).eq("status", "pending"),
  ]);
  return { pending: orders.count ?? 0, unread: messages.count ?? 0, reviews: reviews.count ?? 0 };
}
