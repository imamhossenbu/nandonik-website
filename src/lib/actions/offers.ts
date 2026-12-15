"use server";

import { updateTag } from "next/cache";
import { getCatalog } from "@/lib/api/catalog";

/** Called by open pages when an offer should have started or ended. Safe for anyone: it only drops prices that really are out of date. */
export async function refreshOffers(): Promise<boolean> {
  const { changesAt } = await getCatalog();
  if (!changesAt || Date.parse(changesAt) > Date.now()) return false;
  updateTag("catalog");
  return true;
}
