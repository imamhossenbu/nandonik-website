"use server";

import { updateTag } from "next/cache";
import { after } from "next/server";
import { z } from "zod";
import { STATUS_BADGE } from "@/components/orders/status";
import { done, fail, invalid, SERVER_ERROR, type ActionResult } from "@/lib/action-result";
import { checkoutSchema } from "@/lib/validation/checkout";
import type { OrderStatus } from "@/types";
import { siteUrl } from "@/lib/site-url";
import { adminAction, NOT_ADMIN } from "../db";
import { askForReview } from "../review-request";

type Refusal = { ok: false; reason: string; status?: OrderStatus; name?: string };

function explain(r: Refusal) {
  if (r.reason === "stale") return fail(`অর্ডারটি এখন “${STATUS_BADGE[r.status!].label}” অবস্থায় আছে, তাই এই কাজটি হয়নি`);
  if (r.reason === "stock") return fail(`“${r.name}” স্টকে যথেষ্ট নেই`);
  if (r.reason === "empty") return fail("অন্তত একটি পণ্য রাখতে হবে। পুরো অর্ডার বাদ দিতে চাইলে বাতিল করুন");
  if (r.reason === "not_found") return fail("অর্ডারটি পাওয়া যায়নি");
  return fail("এই অবস্থা থেকে এটি করা যায় না");
}

const broken = (what: string, error: { message: string }) => {
  console.error(`${what}:`, error.message);
  return fail(SERVER_ERROR);
};

/** `from` is the status on the admin's screen; if the order has moved on, nothing is changed. */
export async function changeStatus(id: string, from: OrderStatus, to: OrderStatus, reason?: string): Promise<ActionResult> {
  const a = await adminAction();
  if (!a) return fail(NOT_ADMIN);
  const why = String(reason ?? "").trim().slice(0, 300);
  if (to === "cancelled" && !why) return fail("বাতিলের কারণ দিন");
  const { data, error } = await a.db.rpc("set_order_status", { p_order: id, p_from: from, p_to: to, p_actor: a.admin.id, p_reason: to === "cancelled" ? why : null });
  if (error) return broken("set_order_status", error);
  if (!data.ok) return explain(data);
  // Cancelling returns the products to stock.
  if (to === "cancelled") updateTag("catalog");
  // Delivered is the last step of an order, so this is sent once.
  if (to === "delivered") {
    const site = await siteUrl();
    after(() => askForReview(id, site));
  }
  return done(null);
}

const itemsSchema = z.array(z.object({ id: z.uuid(), qty: z.number().int().min(0).max(9999) })).max(50);

export interface OrderPatch {
  customerName: string;
  phone: string;
  district: string;
  upazila: string;
  address: string;
  /** Quantity 0 removes the line. */
  items: { id: string; qty: number }[];
}

export async function editOrder(id: string, patch: OrderPatch): Promise<ActionResult> {
  const a = await adminAction();
  if (!a) return fail(NOT_ADMIN);
  const details = checkoutSchema.safeParse(patch);
  if (!details.success) return invalid(details.error);
  const items = itemsSchema.safeParse(patch.items);
  if (!items.success) return fail("পণ্যের পরিমাণ ঠিক নেই");
  const { data, error } = await a.db.rpc("edit_order", { p_order: id, p_patch: { ...details.data, items: items.data }, p_actor: a.admin.id });
  if (error) return broken("edit_order", error);
  if (!data.ok) return explain(data);
  updateTag("catalog");
  return done(null);
}

/** Seen only in the admin panel. */
export async function saveNote(id: string, note: string): Promise<ActionResult> {
  const a = await adminAction();
  if (!a) return fail(NOT_ADMIN);
  const { error } = await a.db.from("order_private").upsert({ order_id: id, admin_note: String(note).trim().slice(0, 2000) });
  return error ? broken("note", error) : done(null);
}
