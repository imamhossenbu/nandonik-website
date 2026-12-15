import "server-only";
import { notFound } from "next/navigation";
import { cache } from "react";
import { serverClient } from "@/lib/supabase/server";

export interface SessionUser {
  id: string;
  email: string;
}

/** The signed-in visitor, from a verified token. Reads cookies, so call it behind <Suspense>. */
export const getSessionUser = cache(async (): Promise<SessionUser | null> => {
  const { data } = await (await serverClient()).auth.getClaims();
  const claims = data?.claims;
  return claims?.sub ? { id: claims.sub, email: String(claims.email ?? "") } : null;
});

/** The signed-in admin, or null. The database answers, so removing the role works at once. */
export const getAdmin = cache(async (): Promise<SessionUser | null> => {
  const user = await getSessionUser();
  if (!user) return null;
  const { data } = await (await serverClient()).rpc("is_admin");
  return data === true ? user : null;
});

/** For admin pages: everyone else sees a normal 404. */
export async function requireAdmin(): Promise<SessionUser> {
  return (await getAdmin()) ?? notFound();
}
