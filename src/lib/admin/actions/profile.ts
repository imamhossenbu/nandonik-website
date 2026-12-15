"use server";

import { createHmac, randomInt, timingSafeEqual } from "node:crypto";
import { z } from "zod";
import { done, fail, invalid, SERVER_ERROR, type ActionResult } from "@/lib/action-result";
import { adminAction, NOT_ADMIN } from "@/lib/admin/db";
import { sendMail } from "@/lib/email/send";
import { emailChangeMail } from "@/lib/email/templates";
import { allow } from "@/lib/rate-limit";
import { publicClient } from "@/lib/supabase/public";
import { serverClient } from "@/lib/supabase/server";
import { codeField, emailField } from "@/lib/validation/account";
import { adminProfileSchema, type AdminProfileInput } from "@/lib/validation/profile";

const TOO_MANY = "অনেকবার চেষ্টা হয়েছে, 15 মিনিট পর আবার চেষ্টা করুন";
const BAD_CODE = "কোডটি ভুল বা মেয়াদ শেষ। আবার দেখে লিখুন, না হলে নতুন কোড নিন";
const HOUR = 3_600_000;

export async function saveMyProfile(input: AdminProfileInput): Promise<ActionResult> {
  const a = await adminAction();
  if (!a) return fail(NOT_ADMIN);
  const v = adminProfileSchema.safeParse(input);
  if (!v.success) return invalid(v.error);
  const { error } = await a.db.from("profiles").update(v.data).eq("id", a.admin.id);
  if (!error) return done(null);
  console.error("admin profile not saved:", error.message);
  return fail(SERVER_ERROR);
}

/** Ties a code to one account, one new email and a time, so nothing has to be stored until it is entered. */
function sign(userId: string, email: string, code: string, until: number) {
  const key = process.env.SUPABASE_SECRET_KEY;
  if (!key) throw new Error("SUPABASE_SECRET_KEY is not set");
  return createHmac("sha256", key).update(JSON.stringify(["change-email", userId, email, code, until])).digest("hex");
}

/** Step 1: the right password, then a code to the new address. It proves the address is real and theirs: a forgotten password is reset there. */
export async function sendMyEmailCode(input: { email: string; password: string }): Promise<ActionResult<{ token: string; email: string }>> {
  const a = await adminAction();
  if (!a) return fail(NOT_ADMIN);
  const v = z.object({ email: emailField, password: z.string().min(1, "পাসওয়ার্ড দিন") }).safeParse(input);
  if (!v.success) return invalid(v.error);
  const { email, password } = v.data;
  if (email === a.admin.email.toLowerCase()) return fail("এটাই আপনার এখনকার ইমেইল", { email: "এটাই আপনার এখনকার ইমেইল" });
  if (!(await allow(`email-code:${a.admin.id}`, 5, 900))) return fail(TOO_MANY);
  const { error } = await publicClient().auth.signInWithPassword({ email: a.admin.email, password });
  if (error) return fail("পাসওয়ার্ড ভুল", { password: "পাসওয়ার্ড ভুল" });
  const code = String(randomInt(1_000_000)).padStart(6, "0");
  const until = Date.now() + HOUR;
  try {
    await sendMail(emailChangeMail(email, code));
  } catch (e) {
    console.error("email change code failed:", (e as Error).message);
    return fail("কোড পাঠানো যায়নি, একটু পরে আবার চেষ্টা করুন");
  }
  return done({ token: `${until}.${sign(a.admin.id, email, code, until)}`, email });
}

/** Step 2: the code from the new inbox. */
export async function changeMyEmail(input: { email: string; code: string; token: string }): Promise<ActionResult> {
  const a = await adminAction();
  if (!a) return fail(NOT_ADMIN);
  const v = z.object({ email: emailField, code: codeField, token: z.string() }).safeParse(input);
  if (!v.success) return invalid(v.error);
  const { email, code, token } = v.data;
  if (!(await allow(`email-try:${a.admin.id}`, 5, 900))) return fail(TOO_MANY);
  const [until, given = ""] = token.split(".");
  const right = Buffer.from(sign(a.admin.id, email, code, Number(until)));
  const mine = Buffer.from(given);
  if (!(Number(until) > Date.now()) || mine.length !== right.length || !timingSafeEqual(mine, right)) return fail(BAD_CODE, { code: BAD_CODE });
  const { error } = await a.db.auth.admin.updateUserById(a.admin.id, { email, email_confirm: true });
  if (error?.code === "email_exists") return fail("এই ইমেইলে আগে থেকেই আরেকটি অ্যাকাউন্ট আছে");
  if (error) {
    console.error("email not changed:", error.message);
    return fail(SERVER_ERROR);
  }
  // The token in the cookie still carries the old email.
  const renewed = await (await serverClient()).auth.refreshSession();
  if (renewed.error) console.error("session not renewed after an email change:", renewed.error.message);
  return done(null);
}
