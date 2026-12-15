"use server";

import { after } from "next/server";
import type { z } from "zod";
import { done, fail, invalid, LOGIN_REQUIRED, SERVER_ERROR, type ActionResult } from "@/lib/action-result";
import { sendMail } from "@/lib/email/send";
import { existingAccountMail, resetCodeMail, signupCodeMail } from "@/lib/email/templates";
import { allow, clientIp } from "@/lib/rate-limit";
import { adminClient } from "@/lib/supabase/admin";
import { publicClient } from "@/lib/supabase/public";
import { serverClient } from "@/lib/supabase/server";
import { codeSchema, emailField, loginSchema, newPasswordField, registerSchema, type CodeInput, type LoginInput, type RegisterInput } from "@/lib/validation/account";
import { setRemember } from "./remember";
import { getSessionUser } from "./session";

export type LoginStep = { step: "done"; admin?: true } | { step: "code"; email: string };

const TOO_MANY = "অনেকবার চেষ্টা হয়েছে, 15 মিনিট পর আবার চেষ্টা করুন";
const WAIT = "কোড একবার পাঠানো হয়েছে। 1 মিনিট পর আবার চাইতে পারবেন";
const BAD_CODE = "কোডটি ভুল বা মেয়াদ শেষ। আবার দেখে লিখুন, না হলে নতুন কোড নিন";

/** One code a minute and six an hour per email, and a cap per visitor so nobody can flood inboxes. */
async function mayEmail(email: string): Promise<string | null> {
  if (!(await allow(`code-ip:${await clientIp()}`, 20, 3600))) return TOO_MANY;
  if (!(await allow(`code-minute:${email}`, 1, 60))) return WAIT;
  if (!(await allow(`code-hour:${email}`, 6, 3600))) return TOO_MANY;
  return null;
}

async function sendSignupCode(v: { email: string; password: string; name?: string; phone?: string }): Promise<ActionResult<LoginStep>> {
  const refused = await mayEmail(v.email);
  if (refused) return fail(refused);
  const metadata = v.name ? { name: v.name, phone: v.phone } : undefined;
  const auth = adminClient().auth.admin;
  const newCode = () => auth.generateLink({ type: "signup", email: v.email, password: v.password, options: { data: metadata } });
  try {
    const { data, error } = await newCode();
    if (error?.code === "email_exists") {
      await sendMail(existingAccountMail(v.email));
    } else if (error || !data.user) {
      throw error ?? new Error("no user returned");
    } else {
      // For an email that registered before but never entered its code, Supabase keeps the old details.
      const updated = await auth.updateUserById(data.user.id, { password: v.password, ...(metadata && { user_metadata: metadata }) });
      if (updated.error) throw updated.error;
      // Storing a password cancels the code made above, so email a fresh one.
      const fresh = await newCode();
      if (fresh.error) throw fresh.error;
      await sendMail(signupCodeMail(v.email, fresh.data.properties.email_otp));
    }
    return done({ step: "code", email: v.email });
  } catch (e) {
    console.error("signup code failed:", (e as Error).message);
    return fail("কোড পাঠানো যায়নি, একটু পরে আবার চেষ্টা করুন");
  }
}

export async function register(input: RegisterInput): Promise<ActionResult<LoginStep>> {
  const v = registerSchema.safeParse(input);
  return v.success ? sendSignupCode(v.data) : invalid(v.error);
}

/** Storing a password ends every session of the account, this one too, so sign in again with the new one. */
async function storePassword(user: { id: string; email: string }, password: string): Promise<ActionResult> {
  const updated = await adminClient().auth.admin.updateUserById(user.id, { password });
  if (updated.error) {
    console.error("password not stored:", updated.error.message);
    return fail(SERVER_ERROR);
  }
  const { auth } = await serverClient();
  const { error } = await auth.signInWithPassword({ email: user.email, password });
  if (!error) return done(null);
  console.error("no login after a new password:", error.message);
  await auth.signOut({ scope: "local" });
  return fail("নতুন পাসওয়ার্ড সেভ হয়েছে। এবার সেটি দিয়ে লগইন করুন");
}

/** Checks a code and signs the visitor in, then stores the password of whoever held the code. */
async function enterCode(v: z.output<typeof codeSchema>) {
  if (!(await allow(`code-try:${v.email}`, 5, 900)) || !(await allow(`code-try-ip:${await clientIp()}`, 30, 900))) return fail(TOO_MANY);
  const supabase = await serverClient();
  const { data, error } = await supabase.auth.verifyOtp({ email: v.email, token: v.code, type: "email" });
  if (error || !data.user) return fail(BAD_CODE, { code: BAD_CODE });
  const stored = await storePassword({ id: data.user.id, email: v.email }, v.password);
  return stored.ok ? done(data.user) : stored;
}

export async function verifyRegistration(input: CodeInput): Promise<ActionResult> {
  const v = codeSchema.safeParse(input);
  if (!v.success) return invalid(v.error);
  const r = await enterCode(v.data);
  if (!r.ok) return r;
  // The profile row was made on the first attempt; take the latest name and mobile.
  const { name, phone } = r.data.user_metadata ?? {};
  if (name) await adminClient().from("profiles").update({ name, phone }).eq("id", r.data.id);
  return done(null);
}

export async function login(input: LoginInput): Promise<ActionResult<LoginStep>> {
  const v = loginSchema.safeParse(input);
  if (!v.success) return invalid(v.error);
  const ip = await clientIp();
  if (!(await allow(`login:${v.data.email}:${ip}`, 10, 900)) || !(await allow(`login-ip:${ip}`, 50, 900))) return fail(TOO_MANY);
  const { remember, ...who } = v.data;
  await setRemember(remember);
  const db = await serverClient();
  const { error } = await db.auth.signInWithPassword(who);
  if (!error) return done({ step: "done", ...((await db.rpc("is_admin")).data === true && { admin: true as const }) });
  if (error.code === "email_not_confirmed") return sendSignupCode(who);
  if (error.code === "invalid_credentials") return fail("ইমেইল বা পাসওয়ার্ড ভুল");
  console.error("login failed:", error.message);
  return fail(SERVER_ERROR);
}

/** Always gives the same answer, so it cannot be used to find out who has an account. */
export async function requestReset(rawEmail: string): Promise<ActionResult<{ email: string }>> {
  const v = emailField.safeParse(rawEmail);
  if (!v.success) return fail(v.error.issues[0].message);
  const email = v.data;
  const refused = await mayEmail(email);
  if (refused) return fail(refused);
  after(async () => {
    try {
      const { data, error } = await adminClient().auth.admin.generateLink({ type: "recovery", email });
      if (error) {
        if (error.code !== "user_not_found") throw error;
        return;
      }
      await sendMail(resetCodeMail(email, data.properties.email_otp));
    } catch (e) {
      console.error("reset code failed:", (e as Error).message);
    }
  });
  return done({ email });
}

export async function resetPassword(input: CodeInput): Promise<ActionResult> {
  const v = codeSchema.safeParse(input);
  if (!v.success) return invalid(v.error);
  const r = await enterCode(v.data);
  return r.ok ? done(null) : r;
}

export async function changePassword(input: { current: string; next: string }): Promise<ActionResult> {
  const user = await getSessionUser();
  if (!user) return fail(LOGIN_REQUIRED);
  const next = newPasswordField.safeParse(input.next);
  if (!next.success) return fail(next.error.issues[0].message, { next: next.error.issues[0].message });
  if (!(await allow(`password:${user.id}`, 5, 900))) return fail(TOO_MANY);
  const { error } = await publicClient().auth.signInWithPassword({ email: user.email, password: String(input.current) });
  if (error) return fail("বর্তমান পাসওয়ার্ড ভুল", { current: "বর্তমান পাসওয়ার্ড ভুল" });
  return storePassword(user, next.data);
}

export async function logout(): Promise<void> {
  await (await serverClient()).auth.signOut({ scope: "local" });
  await setRemember(true);
}
