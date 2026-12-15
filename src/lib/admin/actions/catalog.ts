"use server";

import { randomInt } from "node:crypto";
import { updateTag } from "next/cache";
import { done, fail, invalid, SERVER_ERROR, type ActionResult } from "@/lib/action-result";
import {
  categorySchema, offerSchema, productSchema, settingsSchema, stockSchema,
  type CategoryForm, type OfferForm, type ProductForm, type SettingsForm, type StockForm,
} from "@/lib/validation/product";
import { adminAction, NOT_ADMIN } from "../db";

const broken = (what: string, error: { message: string }) => {
  console.error(`${what}:`, error.message);
  return fail(SERVER_ERROR);
};
const SLUG_TAKEN = "এই লিংকের নামটি আগে ব্যবহার হয়েছে, অন্য একটি দিন";
const letters = "abcdefghijklmnopqrstuvwxyz0123456789";
const makeSlug = () => `p-${Array.from({ length: 6 }, () => letters[randomInt(letters.length)]).join("")}`;

export async function saveProduct(input: ProductForm): Promise<ActionResult<{ id: string }>> {
  const a = await adminAction();
  if (!a) return fail(NOT_ADMIN);
  const v = productSchema.safeParse(input);
  if (!v.success) return invalid(v.error);
  const { data, error } = await a.db.rpc("save_product", { p: { ...v.data, slug: v.data.slug || makeSlug() }, p_actor: a.admin.id });
  if (error) return broken("save_product", error);
  if (!data.ok) {
    if (data.reason === "slug") return fail(SLUG_TAKEN, { slug: SLUG_TAKEN });
    if (data.reason === "saved") return fail("পণ্যটি আগেই যোগ হয়েছে। পণ্যের তালিকা থেকে খুলে দেখুন");
    if (data.reason === "label") return fail("দুটি অপশনের নাম একই");
    if (data.reason === "category") return fail("ক্যাটাগরিটি আর নেই, অন্য একটি বেছে নিন", { categoryId: "অন্য একটি বেছে নিন" });
    return fail("পণ্যটি এর মধ্যে অন্য জায়গা থেকে বদলেছে। পাতাটি নতুন করে খুলে আবার চেষ্টা করুন");
  }
  updateTag("catalog");
  return done({ id: data.id as string });
}

/** A product that was ever ordered is hidden instead, so old orders keep working. */
export async function deleteProduct(id: string): Promise<ActionResult<{ hidden: boolean }>> {
  const a = await adminAction();
  if (!a) return fail(NOT_ADMIN);
  const { data, error } = await a.db.rpc("remove_product", { p_id: String(id) });
  if (error) return broken("remove_product", error);
  if (!data.ok) return fail("পণ্যটি পাওয়া যায়নি");
  updateTag("catalog");
  return done({ hidden: data.hidden as boolean });
}

export async function adjustStock(input: StockForm): Promise<ActionResult<{ stock: number }>> {
  const a = await adminAction();
  if (!a) return fail(NOT_ADMIN);
  const v = stockSchema.safeParse(input);
  if (!v.success) return invalid(v.error);
  const s = v.data;
  if (s.mode !== "set" && s.qty === 0) return fail("কয়টি তা লিখুন", { qty: "কয়টি তা লিখুন" });
  const { data, error } = await a.db.rpc("adjust_stock", {
    p_product: s.productId, p_variant: s.variantId, p_mode: s.mode, p_qty: s.qty, p_seen: s.seen, p_reason: s.reason, p_note: s.note, p_actor: a.admin.id, p_key: s.key,
  });
  if (error) return broken("adjust_stock", error);
  // Also after a refusal: the stock on the screen was out of date.
  updateTag("catalog");
  if (data.ok) return done({ stock: data.stock as number });
  if (data.reason === "stock") return fail(`স্টকে আছে মাত্র ${data.stock}টি`);
  if (data.reason === "stale") return fail(`এর মধ্যে স্টক বদলে ${data.stock}টি হয়েছে। দেখে আবার দিন`);
  return fail("পণ্যটি পাওয়া যায়নি");
}

export async function saveOffer(input: OfferForm): Promise<ActionResult> {
  const a = await adminAction();
  if (!a) return fail(NOT_ADMIN);
  const v = offerSchema.safeParse(input);
  if (!v.success) return invalid(v.error);
  if (Date.parse(v.data.ends) <= Date.now()) return fail("শেষের সময় পার হয়ে গেছে", { ends: "সামনের কোনো সময় দিন" });
  const { data, error } = await a.db.rpc("set_offer", { p: v.data });
  if (error) return broken("set_offer", error);
  if (!data.ok) return fail(`“${data.name}”-এর দামের চেয়ে ছাড় বেশি হয়ে যাচ্ছে`, { value: "ছাড় কমান" });
  updateTag("catalog");
  return done(null);
}

export async function clearOffer(products: string[]): Promise<ActionResult> {
  const a = await adminAction();
  if (!a) return fail(NOT_ADMIN);
  const { error } = await a.db.rpc("set_offer", { p: { products: products.map(String), kind: null } });
  if (error) return broken("set_offer", error);
  updateTag("catalog");
  return done(null);
}

export async function saveCategory(input: CategoryForm): Promise<ActionResult> {
  const a = await adminAction();
  if (!a) return fail(NOT_ADMIN);
  const v = categorySchema.safeParse(input);
  if (!v.success) return invalid(v.error);
  const row = { name: v.data.name, slug: v.data.slug, image: v.data.image, is_visible: v.data.isVisible };
  const table = a.db.from("categories");
  // New ones go to the end.
  const { error } = v.data.id ? await table.update(row).eq("id", v.data.id) : await table.insert({ ...row, position: 10_000 });
  if (error) return error.code === "23505" ? fail(SLUG_TAKEN, { slug: SLUG_TAKEN }) : broken("category", error);
  updateTag("catalog");
  return done(null);
}

export async function deleteCategory(id: string): Promise<ActionResult> {
  const a = await adminAction();
  if (!a) return fail(NOT_ADMIN);
  const { error } = await a.db.from("categories").delete().eq("id", String(id));
  if (error) return error.code === "23503" ? fail("এই ক্যাটাগরিতে পণ্য আছে। আগে পণ্যগুলো অন্য ক্যাটাগরিতে নিন, অথবা ক্যাটাগরিটি লুকিয়ে রাখুন") : broken("category", error);
  updateTag("catalog");
  return done(null);
}

export async function sortCategories(ids: string[]): Promise<ActionResult> {
  const a = await adminAction();
  if (!a) return fail(NOT_ADMIN);
  const { error } = await a.db.rpc("sort_categories", { p_ids: ids.map(String) });
  if (error) return broken("sort_categories", error);
  updateTag("catalog");
  return done(null);
}

export async function saveSettings(input: SettingsForm): Promise<ActionResult> {
  const a = await adminAction();
  if (!a) return fail(NOT_ADMIN);
  const v = settingsSchema.safeParse(input);
  if (!v.success) return invalid(v.error);
  const s = v.data;
  const [shop, own] = await Promise.all([
    a.db.from("store_settings").update({ phone: s.phone, email: s.email, address: s.address, whatsapp: s.whatsapp, facebook_page: s.facebookPage, delivery_inside: s.inside, delivery_outside: s.outside }).eq("id", true),
    a.db.from("private_settings").update({ alert_email: s.alertEmail }).eq("id", true),
  ]);
  const error = shop.error ?? own.error;
  if (error) return broken("settings", error);
  updateTag("settings");
  return done(null);
}
