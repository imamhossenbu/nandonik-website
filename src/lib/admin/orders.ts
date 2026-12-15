import "server-only";
import { ORDER_COLUMNS, toOrder, type OrderRow } from "@/lib/api/rows";
import type { Order, OrderStatus } from "@/types";
import { adminDb } from "./db";
import { dayRange, PER_PAGE, textFilter } from "./search";
import type { OrderLine } from "./stats";

export const STATUSES: OrderStatus[] = ["pending", "confirmed", "shipped", "delivered", "cancelled"];

export interface OrderQuery {
  status: OrderStatus | null;
  q: string;
  from: string;
  to: string;
  page: number;
}

export interface OrderListRow extends OrderLine {
  upazila: string;
  items: number;
}

export async function listOrders({ status, q, from, to, page }: OrderQuery): Promise<{ rows: OrderListRow[]; counts: Record<OrderStatus, number> }> {
  const db = await adminDb();
  const days = dayRange(from, to);
  const select = (columns: string, head: boolean) => {
    let query = db.from("orders").select(columns, head ? { count: "exact", head } : {});
    if (q.trim()) query = query.or(textFilter(["order_number", "customer_name", "phone"], q));
    if (days.from) query = query.gte("created_at", days.from);
    if (days.to) query = query.lte("created_at", days.to);
    return query;
  };
  let list = select("id, order_number, customer_name, phone, district, upazila, total, status, created_at, order_items (qty)", false);
  if (status) list = list.eq("status", status);
  const [rows, ...counts] = await Promise.all([
    list.order("created_at", { ascending: false }).order("id").range((page - 1) * PER_PAGE, page * PER_PAGE - 1),
    ...STATUSES.map((s) => select("id", true).eq("status", s)),
  ]);
  if (rows.error) throw new Error(`orders: ${rows.error.message}`);
  const data = rows.data as unknown as (OrderRow & { order_items: { qty: number }[] })[];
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
    })),
    counts: Object.fromEntries(STATUSES.map((s, i) => [s, counts[i].count ?? 0])) as Record<OrderStatus, number>,
  };
}

export interface AdminOrder extends Order {
  adminNote: string;
  isMember: boolean;
  /** Other orders from the same mobile: useful before sending a parcel with cash on delivery. */
  earlier: { total: number; delivered: number; cancelled: number };
}

export async function getOrderForAdmin(id: string): Promise<AdminOrder | null> {
  const db = await adminDb();
  if (!/^[0-9a-f-]{36}$/i.test(id)) return null;
  const { data, error } = await db.from("orders").select(`${ORDER_COLUMNS}, user_id, order_private (admin_note)`).eq("id", id).maybeSingle();
  if (error) throw new Error(`order: ${error.message}`);
  if (!data) return null;
  const row = data as unknown as OrderRow & { user_id: string | null; order_private: { admin_note: string } | null };
  const same = await db.from("orders").select("status").eq("phone", row.phone).neq("id", id).limit(1000);
  const statuses = (same.data ?? []).map((o) => o.status);
  return {
    ...toOrder(row),
    adminNote: row.order_private?.admin_note ?? "",
    isMember: row.user_id !== null,
    earlier: { total: statuses.length, delivered: statuses.filter((s) => s === "delivered").length, cancelled: statuses.filter((s) => s === "cancelled").length },
  };
}
