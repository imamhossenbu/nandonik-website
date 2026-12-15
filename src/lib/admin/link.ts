export type Params = Record<string, string | string[] | undefined>;

/** The same page with some query values changed; empty ones are left out. */
export function linkWith(path: string, current: Params, change: Record<string, string | number>) {
  const p = new URLSearchParams();
  for (const [k, v] of Object.entries({ ...current, ...change })) if (v !== undefined && String(v) !== "") p.set(k, String(v));
  const q = p.toString();
  return q ? `${path}?${q}` : path;
}
