import "server-only";
import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import { connection } from "next/server";
import { cookieLife, SESSION_ONLY } from "@/lib/auth/session-only";
import { SUPABASE_PUBLISHABLE_KEY, SUPABASE_URL } from "./env";

/** Acts as the signed-in visitor, so Row Level Security applies. */
export async function serverClient() {
  // Next also renders pages ahead of a click, with cookies; account data is left out of those.
  await connection();
  const jar = await cookies();
  return createServerClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY, {
    cookies: {
      getAll: () => jar.getAll(),
      setAll: (list) => {
        try {
          const sessionOnly = jar.has(SESSION_ONLY);
          for (const { name, value, options } of list) jar.set(name, value, cookieLife(options, sessionOnly));
        } catch {
          // Pages cannot set cookies; src/proxy.ts has already refreshed the session.
        }
      },
    },
  });
}
