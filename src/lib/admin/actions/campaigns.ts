"use server";

import { done, fail, invalid, SERVER_ERROR, type ActionResult } from "@/lib/action-result";
import { openMailer, sendMail, type Mail } from "@/lib/email/send";
import { newsletterMail } from "@/lib/email/templates";
import { siteUrl } from "@/lib/site-url";
import { isUuid } from "@/lib/utils/uuid";
import { letterSchema, testSchema, type Letter } from "@/lib/validation/newsletter";
import { DAILY_LIMIT, mailProducts } from "../campaigns";
import { adminAction, NOT_ADMIN } from "../db";

const broken = (what: string, error: { message: string }) => {
  console.error(`${what}:`, error.message);
  return fail(SERVER_ERROR);
};

export async function sendTestLetter(input: Letter & { to: string }): Promise<ActionResult> {
  const a = await adminAction();
  if (!a) return fail(NOT_ADMIN);
  const v = testSchema.safeParse(input);
  if (!v.success) return invalid(v.error);
  try {
    const site = await siteUrl();
    const mail = newsletterMail(v.data.to, v.data, await mailProducts(v.data.products), site, `${site}/unsubscribe`);
    await sendMail({ ...mail, subject: `[পরীক্ষা] ${mail.subject}` });
    return done(null);
  } catch (e) {
    console.error("test letter:", (e as Error).message);
    return fail("ইমেইল পাঠানো যায়নি। ঠিকানা আর ইমেইলের সেটিংস দেখে আবার চেষ্টা করুন");
  }
}

/** Only fixes who gets it; `sendSome` does the sending. `id` is made by the form. */
export async function createCampaign(id: string, input: Letter): Promise<ActionResult<{ id: string }>> {
  const a = await adminAction();
  if (!a) return fail(NOT_ADMIN);
  const v = letterSchema.safeParse(input);
  if (!v.success) return invalid(v.error);
  if (!isUuid(id)) return fail(SERVER_ERROR);
  const { data, error } = await a.db.rpc("create_campaign", { p_id: id, p_subject: v.data.subject, p_body: v.data.body, p_products: v.data.products, p_actor: a.admin.id });
  if (error) return broken("create_campaign", error);
  return data > 0 ? done({ id }) : fail("তালিকায় পাঠানোর মতো কোনো ইমেইল নেই");
}

/** True when only this address is at fault; otherwise (login, connection, Gmail's own limit) the next one would fail as well. */
function addressRefused(e: { responseCode?: number; message: string; code?: string }) {
  return e.code === "EENVELOPE" && (e.responseCode ?? 0) >= 500 && !/5\.4\.5|5\.7\.|limit|quota/i.test(e.message);
}

export interface Progress {
  /** "more": call again. "limit": today's share is used up. "stopped": the mail server refuses everything now. */
  state: "more" | "done" | "limit" | "stopped";
}

const WORK_MS = 6_000;

/** Sends for a few seconds and returns, so no request runs long. The page calls it until everything is sent. */
export async function sendSome(id: string): Promise<ActionResult<Progress>> {
  const a = await adminAction();
  if (!a) return fail(NOT_ADMIN);
  if (!isUuid(id)) return fail(SERVER_ERROR);
  const { data: letter, error } = await a.db.from("campaigns").select("subject, body, products").eq("id", id).maybeSingle();
  if (error) return broken("campaign", error);
  if (!letter) return fail("ইমেইলটি পাওয়া যায়নি");
  const [site, products] = [await siteUrl(), await mailProducts(letter.products)];
  let mailer: ReturnType<typeof openMailer> | null = null;
  const until = Date.now() + WORK_MS;
  try {
    mailer = openMailer(true);
    while (Date.now() < until) {
      const { data: next, error: failed } = await a.db.rpc("next_campaign_mail", { p_campaign: id, p_limit: DAILY_LIMIT });
      if (failed) return broken("next_campaign_mail", failed);
      if (next.state !== "send") return done({ state: next.state });
      const leave = `${site}/unsubscribe?t=${next.token}`;
      const mail: Mail = {
        ...newsletterMail(next.email, letter, products, site, leave),
        // The "unsubscribe" button that Gmail itself shows; without it many of these land in spam.
        headers: { "List-Unsubscribe": `<${site}/unsubscribe/one-click?t=${next.token}>`, "List-Unsubscribe-Post": "List-Unsubscribe=One-Click" },
      };
      const mark = (change: object) => a.db.from("campaign_mails").update(change).eq("id", next.id);
      try {
        await mailer.send(mail);
      } catch (e) {
        const err = e as Error & { responseCode?: number; code?: string };
        console.error("campaign mail:", err.code, err.responseCode ?? "");
        if (addressRefused(err)) {
          await mark({ status: "failed", sent_at: null, error: "এই ঠিকানায় ইমেইল নেয় না" });
          continue;
        }
        await mark({ status: "pending", sent_at: null });
        return done({ state: "stopped" });
      }
      await mark({ status: "sent" });
    }
    return done({ state: "more" });
  } catch (e) {
    return broken("campaign", e as Error);
  } finally {
    mailer?.close();
  }
}

export async function retryFailed(id: string): Promise<ActionResult> {
  const a = await adminAction();
  if (!a) return fail(NOT_ADMIN);
  if (!isUuid(id)) return fail(SERVER_ERROR);
  const { error } = await a.db.from("campaign_mails").update({ status: "pending", error: "" }).eq("campaign_id", id).eq("status", "failed");
  return error ? broken("retry", error) : done(null);
}

/** Those who already got it have it; nobody else will. */
export async function dropWaiting(id: string): Promise<ActionResult> {
  const a = await adminAction();
  if (!a) return fail(NOT_ADMIN);
  if (!isUuid(id)) return fail(SERVER_ERROR);
  const { error } = await a.db.from("campaign_mails").delete().eq("campaign_id", id).eq("status", "pending");
  return error ? broken("drop waiting", error) : done(null);
}
