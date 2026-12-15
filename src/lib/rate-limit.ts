import "server-only";
import { headers } from "next/headers";
import { adminClient } from "@/lib/supabase/admin";

/** Counts this attempt; false once there were `max` in the last `seconds`. */
export async function allow(key: string, max: number, seconds: number): Promise<boolean> {
  const { data, error } = await adminClient().rpc("hit_rate_limit", { p_key: key, p_max: max, p_window: `${seconds} seconds` });
  if (error) throw new Error(`rate limit: ${error.message}`);
  return data === true;
}

/** The visitor's address as reported by the host's proxy. */
export async function clientIp(): Promise<string> {
  const h = await headers();
  return h.get("x-real-ip") ?? h.get("x-forwarded-for")?.split(",")[0].trim() ?? "unknown";
}
