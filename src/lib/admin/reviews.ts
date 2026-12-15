import "server-only";
import { NO_IMAGE } from "@/lib/api/rows";
import { adminDb } from "./db";
import { dayRange, PER_PAGE, textFilter } from "./search";

export type ReviewStatus = "pending" | "approved" | "hidden";
export const REVIEW_STATUSES: ReviewStatus[] = ["pending", "approved", "hidden"];

export interface AdminReview {
  id: string;
  productName: string;
  /** Null when the product has been deleted since. */
  product: { id: string; slug: string; visible: boolean } | null;
  image: string;
  orderId: string;
  orderNumber: string;
  name: string;
  district: string;
  rating: number;
  body: string;
  status: ReviewStatus;
  onHome: boolean;
  createdAt: string;
}

interface Query {
  status: ReviewStatus | null;
  q: string;
  rating: string;
  from: string;
  to: string;
  page: number;
}

export async function listReviews({ status, q, rating, from, to, page }: Query): Promise<{ rows: AdminReview[]; counts: Record<ReviewStatus, number> }> {
  const db = await adminDb();
  const days = dayRange(from, to);
  const select = (columns: string, head: boolean) => {
    let query = db.from("reviews").select(columns, head ? { count: "exact", head } : {});
    if (q.trim()) query = query.or(textFilter(["name", "product_name", "body"], q));
    if (/^[1-5]$/.test(rating)) query = query.eq("rating", Number(rating));
    if (days.from) query = query.gte("created_at", days.from);
    if (days.to) query = query.lte("created_at", days.to);
    return query;
  };
  let list = select("*, orders (order_number)", false);
  if (status) list = list.eq("status", status);
  const [found, ...counts] = await Promise.all([
    list.order("created_at", { ascending: false }).order("id").range((page - 1) * PER_PAGE, page * PER_PAGE - 1),
    ...REVIEW_STATUSES.map((s) => select("id", true).eq("status", s)),
  ]);
  if (found.error) throw new Error(`reviews: ${found.error.message}`);
  const rows = found.data as unknown as { id: string; product_id: string; product_name: string; order_id: string; orders: { order_number: string }; name: string; district: string; rating: number; body: string; status: ReviewStatus; on_home: boolean; created_at: string }[];
  const ids = [...new Set(rows.map((r) => r.product_id))];
  const products = ids.length ? ((await db.from("products").select("id, slug, images, is_visible").in("id", ids)).data ?? []) : [];
  return {
    counts: Object.fromEntries(REVIEW_STATUSES.map((s, i) => [s, counts[i].count ?? 0])) as Record<ReviewStatus, number>,
    rows: rows.map((r) => {
      const p = products.find((x) => x.id === r.product_id);
      return {
        id: r.id, productName: r.product_name, product: p ? { id: p.id, slug: p.slug, visible: p.is_visible } : null, image: p?.images[0] ?? NO_IMAGE, orderId: r.order_id, orderNumber: r.orders.order_number,
        name: r.name, district: r.district, rating: r.rating, body: r.body, status: r.status, onHome: r.on_home, createdAt: r.created_at,
      };
    }),
  };
}
