import "server-only";
import { ORDER_COLUMNS, toOrder, type OrderRow } from "@/lib/api/rows";
import type { Order, OrderStatus } from "@/types";
import { adminDb } from "./db";
import { dayRange, PER_PAGE, textFilter } from "./search";
import type { OrderLine } from "./stats";

export const STATUSES: OrderStatus[] = ["pending", "confirmed", "shipped", "delivered", "cancelled"];

/** Every filter of the list as the address bar holds it; empty means "any". */
export const NO_ORDER_FILTER = { q: "", from: "", to: "", district: "", who: "", min: "", max: "", sort: "" };
export type OrderFilter = typeof NO_ORDER_FILTER;

export interface OrderListRow extends OrderLine {
  upazila: string;
  items: number;
  /** The first picture, for recognising the order. */
  image: string;
}

const SORTS: Record<string, [column: string, ascending: boolean]> = { old: ["created_at", true], high: ["total", false], low: ["total", true] };
const amount = (s: string) => (/^\d{1,9}$/.test(s) ? Number(s) : null);

export async function listOrders({ status, page, ...f }: OrderFilter & { status: OrderStatus | null; page: number }): Promise<{ rows: OrderListRow[]; counts: Record<OrderStatus, number> }> {
  const db = await adminDb();
  const days = dayRange(f.from, f.to);
  const [min, max] = [amount(f.min), amount(f.max)];
  const select = (columns: string, head: boolean) => {
    let query = db.from("orders").select(columns, head ? { count: "exact", head } : {});
    if (f.q.trim()) query = query.or(textFilter(["order_number", "customer_name", "phone"], f.q));
    if (f.district) query = query.eq("district", f.district);
    if (f.who === "guest") query = query.is("user_id", null);
    if (f.who === "member") query = query.not("user_id", "is", null);
    if (min !== null) query = query.gte("total", min);
    if (max !== null) query = query.lte("total", max);
    if (days.from) query = query.gte("created_at", days.from);
    if (days.to) query = query.lte("created_at", days.to);
    return query;
  };
  let list = select("id, order_number, customer_name, phone, district, upazila, total, status, created_at, order_items (qty, image)", false);
  if (status) list = list.eq("status", status);
  const [column, ascending] = Object.hasOwn(SORTS, f.sort) ? SORTS[f.sort] : ["created_at", false];
  const [rows, ...counts] = await Promise.all([
    list.order(column, { ascending }).order("id").range((page - 1) * PER_PAGE, page * PER_PAGE - 1),
    ...STATUSES.map((s) => select("id", true).eq("status", s)),
  ]);
  if (rows.error) throw new Error(`orders: ${rows.error.message}`);
  const data = rows.data as unknown as (OrderRow & { order_items: { qty: number; image: string }[] })[];
  return {
    rows: data.map((o) => ({
      id: o.id,
      orderNumber: o.order_number,
      customerName: o.customer_name,
      phone: o.phone,
      district: o.district,
      upazila: o.upazila,
      total: o.total,
      status: o.status,
      createdAt: o.created_at,
      items: o.order_items.reduce((n, i) => n + i.qty, 0),
      image: o.order_items[0]?.image ?? "",
    })),
    counts: Object.fromEntries(STATUSES.map((s, i) => [s, counts[i].count ?? 0])) as Record<OrderStatus, number>,
  };
}

/** The largest order so far: the end of the amount slider. */
export async function getTopTotal(): Promise<number> {
  const { data } = await (await adminDb()).from("orders").select("total").order("total", { ascending: false }).limit(1);
  return data?.[0]?.total ?? 0;
}

export interface AdminOrder extends Order {
  adminNote: string;
  isMember: boolean;
  /** Other orders from the same mobile: useful before sending a parcel with cash on delivery. */
  earlier: { total: number; delivered: number; cancelled: number; latest: { id: string; orderNumber: string; total: number; status: OrderStatus; createdAt: string }[] };
}

export async function getOrderForAdmin(id: string): Promise<AdminOrder | null> {
  const db = await adminDb();
  if (!/^[0-9a-f-]{36}$/i.test(id)) return null;
  const { data, error } = await db.from("orders").select(`${ORDER_COLUMNS}, user_id, order_private (admin_note)`).eq("id", id).maybeSingle();
  if (error) throw new Error(`order: ${error.message}`);
  if (!data) return null;
  const row = data as unknown as OrderRow & { user_id: string | null; order_private: { admin_note: string } | null };
  const same = await db.from("orders").select("id, order_number, total, status, created_at").eq("phone", row.phone).neq("id", id).order("created_at", { ascending: false }).limit(1000);
  const others = same.data ?? [];
  const count = (s: OrderStatus) => others.filter((o) => o.status === s).length;
  return {
    ...toOrder(row),
    adminNote: row.order_private?.admin_note ?? "",
    isMember: row.user_id !== null,
    earlier: {
      total: others.length, delivered: count("delivered"), cancelled: count("cancelled"),
      latest: others.slice(0, 4).map((o) => ({ id: o.id, orderNumber: o.order_number, total: o.total, status: o.status, createdAt: o.created_at })),
    },
  };
}
