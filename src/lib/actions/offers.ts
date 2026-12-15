"use server";

import { updateTag } from "next/cache";
import { getCatalog } from "@/lib/api/catalog";

/**
 * Called by open pages when an offer should have started or ended. `seen` is the change that page was waiting for.
 * True when the page should reload its prices. Safe for anyone: it only drops saved prices that really are out of date.
 */
export async function refreshOffers(seen: string | null): Promise<boolean> {
  const { changesAt } = await getCatalog();
  if (changesAt && Date.parse(changesAt) <= Date.now()) {
    updateTag("catalog");
    return true;
  }
  // Another visitor may have renewed the saved prices already; this page still has to catch up.
  return changesAt !== seen;
}
