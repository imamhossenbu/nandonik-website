"use server";

import { done, fail, SERVER_ERROR, type ActionResult } from "@/lib/action-result";
import { isUuid } from "@/lib/utils/uuid";
import { adminAction, NOT_ADMIN } from "../db";

export async function removeSubscriber(id: string): Promise<ActionResult> {
  const a = await adminAction();
  if (!a) return fail(NOT_ADMIN);
  if (!isUuid(id)) return fail(SERVER_ERROR);
  const { error } = await a.db.from("subscribers").delete().eq("id", id);
  if (!error) return done(null);
  console.error("subscribers:", error.message);
  return fail(SERVER_ERROR);
}
