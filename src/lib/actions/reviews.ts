"use server";

import { updateTag } from "next/cache";
import { done, fail, invalid, SERVER_ERROR, type ActionResult } from "@/lib/action-result";
import { getSessionUser } from "@/lib/auth/session";
import { allow, clientIp } from "@/lib/rate-limit";
import { adminClient } from "@/lib/supabase/admin";
import { isUuid } from "@/lib/utils/uuid";
import { deviceOrderIds } from "@/lib/validation/order";
import { reviewSchema, type ReviewInput } from "@/lib/validation/review";

export interface MyReview {
  productId: string;
  rating: number;
  body: string;
  status: "pending" | "approved" | "hidden";
}

/** Waits for the shop's approval. The database checks that this product was delivered to this buyer. */
export async function sendReview(input: ReviewInput): Promise<ActionResult> {
  const v = reviewSchema.safeParse(input);
  if (!v.success) return invalid(v.error);
  if (!(await allow(`review:${await clientIp()}`, 20, 3600))) return fail("অনেকগুলো রিভিউ পাঠানো হয়েছে। একটু পরে আবার চেষ্টা করুন");
  const user = await getSessionUser();
  const { data, error } = await adminClient().rpc("add_review", { p_user: user?.id ?? null, p_order: v.data.orderId, p_product: v.data.productId, p_rating: v.data.rating, p_body: v.data.body });
  if (error) {
    console.error("add_review:", error.message);
    return fail(SERVER_ERROR);
  }
  if (!data.ok) return fail("শুধু ডেলিভারি পাওয়া পণ্যে রিভিউ দেওয়া যায়");
  updateTag("reviews");
  return done(null);
}

/** What this buyer already wrote about an order. A guest order is known only to the device that holds its id. */
export async function myReviews(orderId: string): Promise<MyReview[]> {
  if (!isUuid(orderId)) return [];
  const db = adminClient();
  const [{ data: order }, user] = await Promise.all([db.from("orders").select("user_id").eq("id", orderId).maybeSingle(), getSessionUser()]);
  if (!order || (order.user_id !== null && order.user_id !== user?.id)) return [];
  const { data } = await db.from("reviews").select("product_id, rating, body, status").eq("order_id", orderId);
  return (data ?? []).map((r) => ({ productId: r.product_id, rating: r.rating, body: r.body, status: r.status }));
}

export type Purchase =
  | { state: "ready"; orderId: string; mine: MyReview | null }
  /** Ordered, but not in the buyer's hands yet. */
  | { state: "waiting" }
  | { state: "none"; signedIn: boolean }
  | { state: "error" };

/** Whether this visitor can review a product, and for which order. `device` holds the ids of guest orders made here. */
export async function findMyPurchase(productId: string, device: string[]): Promise<Purchase> {
  const user = await getSessionUser();
  const ids = deviceOrderIds(device);
  const own = [user && `user_id.eq.${user.id}`, ids.length > 0 && `and(user_id.is.null,id.in.(${ids.join(",")}))`].filter(Boolean).join(",");
  if (!own) return { state: "none", signedIn: false };
  if (!(await allow(`my-purchase:${await clientIp()}`, 40, 600))) return { state: "error" };
  const db = adminClient();
  const { data, error } = await db.from("orders").select("id, status, created_at, order_items!inner (product_id)").eq("order_items.product_id", String(productId)).neq("status", "cancelled").or(own);
  if (error) {
    console.error("my purchase:", error.message);
    return { state: "error" };
  }
  if (data.length === 0) return { state: "none", signedIn: !!user };
  const got = data.filter((o) => o.status === "delivered").sort((a, b) => b.created_at.localeCompare(a.created_at));
  if (got.length === 0) return { state: "waiting" };
  const { data: written } = await db.from("reviews").select("order_id, product_id, rating, body, status").eq("product_id", String(productId)).in("order_id", got.map((o) => o.id));
  const r = written?.[0];
  return { state: "ready", orderId: r?.order_id ?? got[0].id, mine: r ? { productId: r.product_id, rating: r.rating, body: r.body, status: r.status } : null };
}
