import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { cookieLife, SESSION_ONLY } from "@/lib/auth/session-only";
import { safeNext } from "@/lib/utils/next-path";
import { SUPABASE_PUBLISHABLE_KEY, SUPABASE_URL } from "@/lib/supabase/env";

/** Pages that only make sense signed in, or only signed out. Anything that protects data is checked in pages and actions. */
function destination({ pathname, searchParams }: URL, signedIn: boolean): string | null {
  if (signedIn) {
    if (pathname === "/account") return safeNext(searchParams.get("next"));
    return pathname === "/orders" ? "/dashboard/orders" : null;
  }
  const members = pathname === "/dashboard" || (pathname.startsWith("/dashboard/") && pathname !== "/dashboard/track");
  return members ? `/account?next=${encodeURIComponent(pathname)}` : null;
}

const isAdminPage = (path: string) => path === "/admin" || path.startsWith("/admin/");

/** No page lives here, so the visitor gets the normal 404. */
const notFound = (request: NextRequest) => NextResponse.rewrite(new URL("/page-not-found", request.url));

/** Keeps a signed-in visitor's session fresh and sends visitors to the page that fits them. */
export async function proxy(request: NextRequest) {
  let response = NextResponse.next({ request });
  // A redirect would lose the data a form action carries.
  const move = (signedIn: boolean) => (request.method === "GET" ? destination(request.nextUrl, signedIn) : null);
  // Guests have nothing to refresh.
  if (!request.cookies.getAll().some((c) => c.name.startsWith("sb-"))) {
    if (isAdminPage(request.nextUrl.pathname)) return notFound(request);
    const to = move(false);
    return to ? NextResponse.redirect(new URL(to, request.url)) : response;
  }

  const supabase = createServerClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY, {
    cookies: {
      getAll: () => request.cookies.getAll(),
      setAll: (list) => {
        for (const { name, value } of list) request.cookies.set(name, value);
        response = NextResponse.next({ request });
        for (const { name, value, options } of list) response.cookies.set(name, value, cookieLife(options, request.cookies.has(SESSION_ONLY)));
      },
    },
  });
  const { data } = await supabase.auth.getClaims();
  // Pages and actions check again; asking here as well lets strangers get a true 404 status.
  if (isAdminPage(request.nextUrl.pathname) && !(data?.claims && (await supabase.rpc("is_admin")).data === true)) return notFound(request);
  const to = move(!!data?.claims);
  if (!to) return response;
  const redirect = NextResponse.redirect(new URL(to, request.url));
  for (const c of response.cookies.getAll()) redirect.cookies.set(c);
  return redirect;
}

export const config = { matcher: ["/((?!_next/static|_next/image|.*\\.(?:png|jpg|jpeg|webp|svg|ico)$).*)"] };
