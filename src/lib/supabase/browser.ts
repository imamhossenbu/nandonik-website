import { createBrowserClient, parseCookieHeader, serializeCookieHeader } from "@supabase/ssr";
import { cookieLife, SESSION_ONLY } from "@/lib/auth/session-only";
import { SUPABASE_PUBLISHABLE_KEY, SUPABASE_URL } from "./env";

const read = () => parseCookieHeader(document.cookie).map((c) => ({ name: c.name, value: c.value ?? "" }));

/** Used only by the admin panel, for live orders and pictures. */
export const browserClient = () =>
  createBrowserClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY, {
    cookies: {
      getAll: read,
      setAll: (list) => {
        const sessionOnly = read().some((c) => c.name === SESSION_ONLY && c.value === "1");
        for (const { name, value, options } of list) document.cookie = serializeCookieHeader(name, value, cookieLife(options, sessionOnly));
      },
    },
  });
