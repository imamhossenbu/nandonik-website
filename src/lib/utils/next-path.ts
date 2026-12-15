/** Where to go after login. Only addresses on this site are followed. */
export function safeNext(raw: string | null, fallback = "/dashboard"): string {
  if (!raw?.startsWith("/")) return fallback;
  try {
    const url = new URL(raw, "http://site.invalid");
    return url.host === "site.invalid" ? url.pathname + url.search : fallback;
  } catch {
    return fallback;
  }
}
