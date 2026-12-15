"use server";

import { updateTag } from "next/cache";
import { z } from "zod";
import { done, fail, SERVER_ERROR, type ActionResult } from "@/lib/action-result";
import { isUuid } from "@/lib/utils/uuid";
import { adminAction, NOT_ADMIN } from "../db";

const changeSchema = z.object({ status: z.enum(["approved", "hidden"]), onHome: z.boolean() }).partial().refine((c) => Object.keys(c).length > 0);
export type ReviewChange = z.infer<typeof changeSchema>;

const finish = (error: { message: string } | null): ActionResult => {
  if (error) {
    console.error("reviews:", error.message);
    return fail(SERVER_ERROR);
  }
  updateTag("reviews");
  return done(null);
};

/** The owner decides whether a review is shown and where. What the buyer wrote cannot be changed. */
export async function updateReview(id: string, change: ReviewChange): Promise<ActionResult> {
  const a = await adminAction();
  if (!a) return fail(NOT_ADMIN);
  const v = changeSchema.safeParse(change);
  if (!isUuid(id) || !v.success) return fail(SERVER_ERROR);
  const { error } = await a.db.from("reviews").update({ ...(v.data.status && { status: v.data.status }), ...(v.data.onHome !== undefined && { on_home: v.data.onHome }) }).eq("id", id);
  return finish(error);
}

export async function deleteReview(id: string): Promise<ActionResult> {
  const a = await adminAction();
  if (!a) return fail(NOT_ADMIN);
  if (!isUuid(id)) return fail(SERVER_ERROR);
  const { error } = await a.db.from("reviews").delete().eq("id", id);
  return finish(error);
}
