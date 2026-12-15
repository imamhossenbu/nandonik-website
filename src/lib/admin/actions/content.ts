"use server";

import { updateTag } from "next/cache";
import { done, fail, invalid, SERVER_ERROR, type ActionResult } from "@/lib/action-result";
import { DEFAULTS } from "@/lib/content/defaults";
import { isSection, layoutSchema, sectionSchema } from "@/lib/content/fields";
import { adminAction, NOT_ADMIN } from "../db";

const finish = (error: { message: string } | null): ActionResult => {
  if (error) {
    console.error("site_content:", error.message);
    return fail(SERVER_ERROR);
  }
  updateTag("content");
  return done(null);
};

export async function saveSection(key: string, input: unknown): Promise<ActionResult> {
  const a = await adminAction();
  if (!a) return fail(NOT_ADMIN);
  if (!isSection(key)) return fail(SERVER_ERROR);
  const v = sectionSchema(key).safeParse(input);
  if (!v.success) return invalid(v.error);
  const { error } = await a.db.from("site_content").upsert({ section: key, data: v.data, updated_at: new Date().toISOString() });
  return finish(error);
}

/** Back to the text the site came with. */
export async function resetSection(key: string): Promise<ActionResult> {
  const a = await adminAction();
  if (!a) return fail(NOT_ADMIN);
  if (!isSection(key)) return fail(SERVER_ERROR);
  const { error } = await a.db.from("site_content").delete().eq("section", key);
  return finish(error);
}

export async function saveLayout(order: { key: string; visible: boolean }[]): Promise<ActionResult> {
  const a = await adminAction();
  if (!a) return fail(NOT_ADMIN);
  const v = layoutSchema.safeParse({ order });
  if (!v.success) return invalid(v.error);
  const left = new Set(DEFAULTS.layout.order.map((s) => s.key));
  const { error } = await a.db.from("site_content").upsert({ section: "layout", data: { order: v.data.order.filter((s) => left.delete(s.key)) }, updated_at: new Date().toISOString() });
  return finish(error);
}
