import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { DEFAULTS, type SiteContent } from "@/lib/content/defaults";
import { readContent } from "@/lib/content/read";
import { adminClient } from "@/lib/supabase/admin";

/** Texts and pictures of the home page, footer and questions. Refreshed by the "content" tag. */
export async function getContent(): Promise<SiteContent> {
  "use cache";
  cacheTag("content");
  const { data, error } = await adminClient().from("site_content").select("section, data");
  if (error) {
    console.error("content:", error.message);
    // The starting text for now; ask again soon.
    cacheLife("minutes");
    return DEFAULTS;
  }
  cacheLife("hours");
  return readContent(data);
}

export interface PublicReview {
  id: string;
  productId: string;
  productName: string;
  name: string;
  district: string;
  rating: number;
  body: string;
  at: string;
}

interface Row { id: string; product_id: string; product_name: string; name: string; district: string; rating: number; body: string; created_at: string }
const COLUMNS = "id, product_id, product_name, name, district, rating, body, created_at";
const toReview = (r: Row): PublicReview => ({ id: r.id, productId: r.product_id, productName: r.product_name, name: r.name, district: r.district, rating: r.rating, body: r.body, at: r.created_at });

/** Approved reviews the owner wants on the home page, newest first. */
export async function getHomeReviews(): Promise<PublicReview[]> {
  "use cache";
  cacheTag("reviews");
  cacheLife("hours");
  const { data, error } = await adminClient().from("reviews").select(COLUMNS).eq("status", "approved").eq("on_home", true).order("created_at", { ascending: false }).limit(12);
  if (error) console.error("home reviews:", error.message);
  return (data ?? []).map(toReview);
}

/** Every approved review of a product. */
export async function getProductReviews(productId: string): Promise<PublicReview[]> {
  "use cache";
  cacheTag("reviews");
  cacheLife("hours");
  const { data, error } = await adminClient().from("reviews").select(COLUMNS).eq("status", "approved").eq("product_id", productId).order("created_at", { ascending: false }).limit(200);
  if (error) console.error("product reviews:", error.message);
  return (data ?? []).map(toReview);
}
