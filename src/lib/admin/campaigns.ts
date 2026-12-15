import "server-only";
import { toProduct, type ProductRow } from "@/lib/api/rows";
import type { MailProduct } from "@/lib/email/templates";
import { getDisplayPrice } from "@/lib/utils/catalog";
import { adminDb } from "./db";

/** Gmail allows about 500 emails a day. The rest is kept for login codes and orders, which use the same address. */
export const DAILY_LIMIT = Number(process.env.NEWSLETTER_DAILY_LIMIT) || 400;

export interface Campaign {
  id: string;
  subject: string;
  createdAt: string;
  sent: number;
  failed: number;
  /** Still to be sent. */
  waiting: number;
}

export async function listCampaigns(): Promise<Campaign[]> {
  const db = await adminDb();
  const { data, error } = await db.rpc("campaign_stats").limit(1000);
  if (error) throw new Error(`campaigns: ${error.message}`);
  return (data as { id: string; subject: string; created_at: string; sent: number; failed: number; waiting: number }[]).map(({ created_at, ...c }) => ({ ...c, createdAt: created_at }));
}

export async function getCampaign(id: string) {
  const db = await adminDb();
  const [stats, { data: letter, error }, { data: failures, error: failed }] = await Promise.all([
    listCampaigns(),
    db.from("campaigns").select("subject, body, products").eq("id", id).maybeSingle(),
    db.from("campaign_mails").select("id, error, subscribers (email)").eq("campaign_id", id).eq("status", "failed").order("id").limit(50),
  ]);
  const e = error ?? failed;
  if (e) throw new Error(`campaign: ${e.message}`);
  const campaign = stats.find((c) => c.id === id);
  if (!letter || !campaign) return null;
  return {
    campaign,
    letter: letter as { subject: string; body: string; products: string[] },
    failures: (failures as unknown as { id: number; error: string; subscribers: { email: string } | null }[]).map((f) => ({ id: f.id, error: f.error, email: f.subscribers?.email ?? "তালিকায় আর নেই" })),
  };
}

/** How many would get an email now (demo addresses never do), and how many may still be sent today. */
export async function getReach(): Promise<{ receivers: number; leftToday: number }> {
  const db = await adminDb();
  const [all, today] = await Promise.all([
    db.from("subscribers").select("id", { count: "exact", head: true }).not("email", "like", "%@example.com"),
    db.from("campaign_mails").select("id", { count: "exact", head: true }).in("status", ["sending", "sent"]).gt("sent_at", new Date(Date.now() - 86_400_000).toISOString()),
  ]);
  const error = all.error ?? today.error;
  if (error) throw new Error(`newsletter reach: ${error.message}`);
  return { receivers: all.count ?? 0, leftToday: Math.max(0, DAILY_LIMIT - (today.count ?? 0)) };
}

export interface MailChoice extends MailProduct {
  id: string;
}

const toMail = (r: ProductRow, now: number): MailChoice => {
  const p = toProduct(r, now);
  const { price, compareAtPrice } = getDisplayPrice(p);
  return { id: p.id, name: p.name, slug: p.slug, image: p.images[0], price, oldPrice: compareAtPrice && compareAtPrice > price ? compareAtPrice : undefined, from: new Set(p.variants.map((v) => v.price)).size > 1 };
};

/** Products on sale with today's prices; with `ids`, only those and in that order. */
export async function mailProducts(ids?: string[]): Promise<MailChoice[]> {
  if (ids?.length === 0) return [];
  const db = await adminDb();
  let query = db.from("products").select("*, product_variants (*), categories!inner (is_visible)").eq("is_visible", true).eq("categories.is_visible", true);
  if (ids) query = query.in("id", ids);
  const { data, error } = await query.order("created_at", { ascending: false }).limit(1000);
  if (error) throw new Error(`mail products: ${error.message}`);
  const now = Date.now();
  const list = (data as unknown as ProductRow[]).map((r) => toMail(r, now));
  return ids ? ids.flatMap((id) => list.find((p) => p.id === id) ?? []) : list;
}
