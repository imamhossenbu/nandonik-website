"use server";

import { done, fail, SERVER_ERROR, type ActionResult } from "@/lib/action-result";
import { adminAction, NOT_ADMIN } from "../db";

export async function markRead(id: string, read: boolean): Promise<ActionResult> {
  const a = await adminAction();
  if (!a) return fail(NOT_ADMIN);
  const { error } = await a.db.from("contact_messages").update({ is_read: read === true }).eq("id", id);
  if (!error) return done(null);
  console.error("markRead:", error.message);
  return fail(SERVER_ERROR);
}
