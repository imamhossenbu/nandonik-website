import "server-only";
import { getAdmin, requireAdmin } from "@/lib/auth/session";
import { adminClient } from "@/lib/supabase/admin";

/**
 * The only way admin code reaches the database. The secret key passes every access rule,
 * so the visitor is checked here, each time, before it is handed out.
 */
export async function adminDb() {
  await requireAdmin();
  return adminClient();
}

/** For Server Actions: null when the visitor is not an admin. */
export async function adminAction() {
  const admin = await getAdmin();
  return admin && { admin, db: adminClient() };
}

export const NOT_ADMIN = "এই কাজের অনুমতি নেই। আবার লগইন করে দেখুন।";
