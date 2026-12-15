import "server-only";
import { adminDb } from "./db";
import { dayRange, PER_PAGE, textFilter } from "./search";

export interface Subscriber {
  id: string;
  email: string;
  createdAt: string;
}

export async function listSubscribers({ q, from, to, page }: { q: string; from: string; to: string; page: number }): Promise<{ rows: Subscriber[]; total: number }> {
  const db = await adminDb();
  const days = dayRange(from, to);
  let query = db.from("subscribers").select("id, email, created_at", { count: "exact" });
  if (q.trim()) query = query.or(textFilter(["email"], q));
  if (days.from) query = query.gte("created_at", days.from);
  if (days.to) query = query.lte("created_at", days.to);
  const { data, error, count } = await query.order("created_at", { ascending: false }).order("id").range((page - 1) * PER_PAGE, page * PER_PAGE - 1);
  // Asking for a page past the end is an empty page, not a failure.
  if (error && error.code !== "PGRST103") throw new Error(`subscribers: ${error.message}`);
  return { rows: (data ?? []).map((s) => ({ id: s.id, email: s.email, createdAt: s.created_at })), total: count ?? 0 };
}
