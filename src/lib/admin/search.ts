import { toEnglishDigits } from "@/lib/utils/digits";
import { normalizePhone } from "@/lib/utils/phone";

export const PER_PAGE = 25;

/** A PostgREST `or` filter for rows where any column contains `text`, with no character acting as a wildcard. */
export function textFilter(columns: string[], text: string): string {
  const q = text.trim();
  const plain = /^[+\-\s\d০-৯]+$/.test(q) ? normalizePhone(q) || q : /^ndk/i.test(q) ? toEnglishDigits(q).replace(/\s/g, "") : q;
  const pattern = plain.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const quoted = `"${pattern.replace(/[\\"]/g, "\\$&")}"`;
  return columns.map((c) => `${c}.imatch.${quoted}`).join(",");
}

const isDay = (s: unknown): s is string => typeof s === "string" && /^\d{4}-\d{2}-\d{2}$/.test(s) && !Number.isNaN(Date.parse(s));

/** Dates picked in the filter are days in Dhaka. */
export const dayRange = (from: unknown, to: unknown) => ({
  from: isDay(from) ? `${from}T00:00:00+06:00` : null,
  to: isDay(to) ? `${to}T23:59:59.999+06:00` : null,
});

export type Params = Record<string, string | string[] | undefined>;
export const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v) ?? "";
export const toPage = (v: string | string[] | undefined) => Math.min(Math.max(1, Math.trunc(Number(one(v))) || 1), 10_000);

/** The same page with some query values changed; empty ones are left out. */
export function linkWith(path: string, current: Params, change: Record<string, string | number>) {
  const p = new URLSearchParams();
  for (const [k, v] of Object.entries({ ...current, ...change })) if (v !== undefined && String(v) !== "") p.set(k, String(v));
  const q = p.toString();
  return q ? `${path}?${q}` : path;
}
