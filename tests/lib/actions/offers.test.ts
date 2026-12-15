import { beforeEach, expect, it, vi } from "vitest";

const h = vi.hoisted(() => ({ changesAt: null as string | null, updateTag: vi.fn() }));
vi.mock("next/cache", () => ({ updateTag: h.updateTag }));
vi.mock("@/lib/api/catalog", () => ({ getCatalog: async () => ({ products: [], categories: [], changesAt: h.changesAt }) }));

import { refreshOffers } from "@/lib/actions/offers";

beforeEach(() => h.updateTag.mockReset());

it("reloads prices only when the saved ones are really out of date", async () => {
  for (const [changesAt, want] of [[null, false], [new Date(Date.now() + 60_000).toISOString(), false], [new Date(Date.now() - 1).toISOString(), true]] as const) {
    h.changesAt = changesAt;
    expect(await refreshOffers(changesAt)).toBe(want);
    expect(h.updateTag).toHaveBeenCalledTimes(want ? 1 : 0);
  }
});

it("tells a page that is behind, even when the saved prices were already renewed for someone else", async () => {
  h.changesAt = null;
  expect(await refreshOffers("2026-12-15T10:00:00.000Z")).toBe(true);
  expect(h.updateTag).not.toHaveBeenCalled();
});
