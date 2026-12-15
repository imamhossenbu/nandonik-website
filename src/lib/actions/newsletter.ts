"use server";

import { done, fail, SERVER_ERROR, type ActionResult } from "@/lib/action-result";
import { allow, clientIp } from "@/lib/rate-limit";
import { adminClient } from "@/lib/supabase/admin";
import { isUuid } from "@/lib/utils/uuid";
import { emailField } from "@/lib/validation/account";

/** The same answer for a new and a known address, so it tells nobody who is on the list. */
export async function subscribe(rawEmail: string): Promise<ActionResult> {
  const v = emailField.safeParse(rawEmail);
  if (!v.success) return fail("সঠিক ইমেইল দিন");
  if (!(await allow(`newsletter:${await clientIp()}`, 10, 3600))) return fail("একটু পরে আবার চেষ্টা করুন");
  const { error } = await adminClient().from("subscribers").upsert({ email: v.data }, { onConflict: "email", ignoreDuplicates: true });
  if (!error) return done(null);
  console.error("subscribe:", error.message);
  return fail(SERVER_ERROR);
}

/** The link in each email carries the subscriber's own token. The same answer for an unknown one: they are off the list either way. */
export async function unsubscribe(token: string): Promise<ActionResult> {
  if (!isUuid(token)) return fail("লিংকটি ঠিক নেই। ইমেইলের লিংকটি আবার চাপুন");
  const { error } = await adminClient().from("subscribers").delete().eq("token", token);
  if (!error) return done(null);
  console.error("unsubscribe:", error.message);
  return fail(SERVER_ERROR);
}
