import "server-only";
import { cache } from "react";
import { requireAdmin } from "@/lib/auth/session";
import { adminClient } from "@/lib/supabase/admin";

/** The signed-in admin's own details, for the menu and the profile page. */
export const getMe = cache(async () => {
  const { id, email } = await requireAdmin();
  const { data, error } = await adminClient().from("profiles").select("name, phone, avatar_url").eq("id", id).single();
  if (error) throw new Error(`admin profile: ${error.message}`);
  return { name: data.name as string, phone: data.phone as string, avatar: data.avatar_url as string | null, email };
});
