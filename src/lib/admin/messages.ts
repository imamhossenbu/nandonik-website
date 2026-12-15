import "server-only";
import { adminDb } from "./db";
import { PER_PAGE } from "./search";

export interface ContactMessage {
  id: string;
  name: string;
  phone: string;
  message: string;
  isRead: boolean;
  createdAt: string;
}

export async function listMessages({ unread, page }: { unread: boolean; page: number }): Promise<{ rows: ContactMessage[]; total: number; unread: number }> {
  const db = await adminDb();
  let list = db.from("contact_messages").select("id, name, phone, message, is_read, created_at", { count: "exact" });
  if (unread) list = list.eq("is_read", false);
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
