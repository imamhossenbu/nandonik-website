import type { z } from "zod";

/** What every Server Action returns. `error` is Bangla text safe to show; `fields` puts messages under inputs. */
export type ActionResult<T = null> = { ok: true; data: T } | { ok: false; error: string; fields?: Record<string, string> };

export const fail = (error: string, fields?: Record<string, string>) => ({ ok: false as const, error, ...(fields && { fields }) });
export const done = <T>(data: T) => ({ ok: true as const, data });

export const SERVER_ERROR = "সমস্যা হয়েছে, একটু পরে আবার চেষ্টা করুন";
export const LOGIN_REQUIRED = "আগে লগইন করুন";

export function invalid(error: z.ZodError) {
  const fields: Record<string, string> = {};
  for (const i of error.issues) fields[i.path.join(".")] ??= i.message;
  return fail(error.issues[0]?.message ?? SERVER_ERROR, fields);
}
