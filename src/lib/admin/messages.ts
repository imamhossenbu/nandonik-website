import "server-only";
import { adminDb } from "./db";
import { dayRange, PER_PAGE, textFilter } from "./search";

export interface ContactMessage {
  id: string;
  name: string;
  phone: string;
  message: string;
  isRead: boolean;
  createdAt: string;
}

export async function listMessages({ unread, q, from, to, page }: { unread: boolean; q: string; from: string; to: string; page: number }): Promise<{ rows: ContactMessage[]; total: number; unread: number }> {
  const db = await adminDb();
  let list = db.from("contact_messages").select("id, name, phone, message, is_read, created_at", { count: "exact" });
  if (unread) list = list.eq("is_read", false);
  if (q.trim()) list = list.or(textFilter(["name", "phone", "message"], q));
  const days = dayRange(from, to);
  if (days.from) list = list.gte("created_at", days.from);
  if (days.to) list = list.lte("created_at", days.to);
  const [rows, waiting] = await Promise.all([
    list.order("created_at", { ascending: false }).order("id").range((page - 1) * PER_PAGE, page * PER_PAGE - 1),
    db.from("contact_messages").select("id", { count: "exact", head: true }).eq("is_read", false),
  ]);
  // Asking for a page past the end is an empty page, not a failure.
  if (rows.error && rows.error.code !== "PGRST103") throw new Error(`messages: ${rows.error.message}`);
  return {
    rows: (rows.data ?? []).map((m) => ({ id: m.id, name: m.name, phone: m.phone, message: m.message, isRead: m.is_read, createdAt: m.created_at })),
    total: rows.count ?? 0,
    unread: waiting.count ?? 0,
  };
}
