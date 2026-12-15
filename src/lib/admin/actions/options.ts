"use server";

import { done, fail, invalid, SERVER_ERROR, type ActionResult } from "@/lib/action-result";
import { isUuid } from "@/lib/utils/uuid";
import { optionSetSchema, type OptionSetForm } from "@/lib/validation/product";
import { adminAction, NOT_ADMIN } from "../db";

const broken = (error: { message: string }) => {
  console.error("option sets:", error.message);
  return fail(SERVER_ERROR);
};
const TAKEN = "এই নামে একটি তালিকা আগে আছে";
const GONE = "তালিকাটি আর নেই। পাতাটি নতুন করে খুলুন";

/** Products keep their own copy of the options, so changing a list never changes a product. */
export async function saveOptionSet(input: OptionSetForm): Promise<ActionResult> {
  const a = await adminAction();
  if (!a) return fail(NOT_ADMIN);
  const v = optionSetSchema.safeParse(input);
  if (!v.success) return invalid(v.error);
  const { id, kind, name } = v.data;
  const items = v.data.items.map((i) => ({ name: i.name, hex: kind === "color" ? i.hex : null }));
  const table = a.db.from("option_sets");
  const { data, error } = id ? await table.update({ name, items }).eq("id", id).select("id") : await table.insert({ kind, name, items }).select("id");
  if (error) return error.code === "23505" ? fail(TAKEN, { name: TAKEN }) : broken(error);
  return data?.length ? done(null) : fail(GONE);
}

/** Puts new sizes or colours from the product form at the end of a list. */
export async function addToOptionSet(id: string, items: OptionSetForm["items"]): Promise<ActionResult> {
  const a = await adminAction();
  if (!a) return fail(NOT_ADMIN);
  if (!isUuid(id) || !Array.isArray(items)) return fail(SERVER_ERROR);
  const { data, error } = await a.db.from("option_sets").select("id, kind, name, items").eq("id", id).maybeSingle();
  if (error) return broken(error);
  if (!data) return fail(GONE);
  const old = data.items as OptionSetForm["items"];
  const fresh = items.filter((i) => !old.some((o) => o.name.toLowerCase() === String(i?.name).trim().toLowerCase()));
  return saveOptionSet({ ...data, items: [...old, ...fresh] } as OptionSetForm);
}

export async function deleteOptionSet(id: string): Promise<ActionResult> {
  const a = await adminAction();
  if (!a) return fail(NOT_ADMIN);
  if (!isUuid(id)) return fail(SERVER_ERROR);
  const { error } = await a.db.from("option_sets").delete().eq("id", id);
  return error ? broken(error) : done(null);
}
