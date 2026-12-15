import { beforeEach, describe, expect, it, vi } from "vitest";

const m = vi.hoisted(() => ({ admin: null as { id: string } | null, from: vi.fn(), updateTag: vi.fn() }));
vi.mock("@/lib/auth/session", () => ({ getAdmin: async () => m.admin, requireAdmin: vi.fn() }));
vi.mock("@/lib/supabase/admin", () => ({ adminClient: () => ({ from: m.from }) }));
vi.mock("next/cache", () => ({ updateTag: m.updateTag }));

import { resetSection, saveLayout, saveSection } from "@/lib/admin/actions/content";
import { removeSubscriber } from "@/lib/admin/actions/newsletter";
import { deleteReview, updateReview } from "@/lib/admin/actions/reviews";
import { toCsv } from "@/lib/admin/csv";
import { DEFAULTS } from "@/lib/content/defaults";

let calls: [string, ...unknown[]][] = [];
const chain = (result: object) => {
  const c: Record<string, unknown> = { then: (f: (v: unknown) => unknown) => Promise.resolve(result).then(f) };
  for (const k of ["upsert", "update", "delete", "eq"]) c[k] = (...args: unknown[]) => { calls.push([k, ...args]); return c; };
  return c;
};
const ID = "6f1c1e5e-6d1e-4c38-9a0c-0d0f5c3c2b11";

beforeEach(() => {
  calls = [];
  m.admin = { id: "a1" };
  m.from.mockReset().mockImplementation(() => chain({ error: null }));
  m.updateTag.mockReset();
});

describe("home page, review and newsletter actions", () => {
  it("refuse anyone who is not an admin before touching data", async () => {
    m.admin = null;
    const all = [saveSection("faq", DEFAULTS.faq), resetSection("faq"), saveLayout([]), updateReview(ID, { status: "approved" }), deleteReview(ID), removeSubscriber(ID)];
    for (const r of await Promise.all(all)) expect(r.ok).toBe(false);
    expect(m.from).not.toHaveBeenCalled();
  });

  it("stores a section without anything that does not belong to it, and refreshes the shop", async () => {
    const items = DEFAULTS.faq.items.map((x, i) => ({ ...x, _k: String(i) }));
    expect((await saveSection("faq", { ...DEFAULTS.faq, items, evil: 1 })).ok).toBe(true);
    const row = calls[0][1] as { section: string; data: object };
    expect(row.section).toBe("faq");
    expect(row.data).toEqual(DEFAULTS.faq);
    expect(m.updateTag).toHaveBeenCalledWith("content");
  });

  it("points at the exact field that is wrong", async () => {
    const r = await saveSection("faq", { ...DEFAULTS.faq, items: [{ q: "কত?", a: "" }] });
    expect(r).toMatchObject({ ok: false, fields: { "items.0.a": "এটি খালি রাখা যাবে না" } });
    expect(calls).toEqual([]);
  });

  it("refuses a section that does not exist, also for a reset", async () => {
    expect((await saveSection("layout", {})).ok).toBe(false);
    expect((await saveSection("__proto__", {})).ok).toBe(false);
    expect((await resetSection("nope")).ok).toBe(false);
    expect(calls).toEqual([]);
  });

  it("goes back to the starting text by deleting the stored one", async () => {
    expect((await resetSection("faq")).ok).toBe(true);
    expect(calls).toEqual([["delete"], ["eq", "section", "faq"]]);
  });

  it("stores only known sections in the order, each once", async () => {
    await saveLayout([{ key: "faq", visible: false }, { key: "faq", visible: true }, { key: "nope", visible: true }, { key: "hero", visible: true }]);
    expect((calls[0][1] as { data: object }).data).toEqual({ order: [{ key: "faq", visible: false }, { key: "hero", visible: true }] });
  });

  it("changes only the state and place of a review", async () => {
    expect((await updateReview(ID, { status: "approved", onHome: false })).ok).toBe(true);
    expect(calls).toEqual([["update", { status: "approved", on_home: false }], ["eq", "id", ID]]);
    expect(m.updateTag).toHaveBeenCalledWith("reviews");
    expect((await updateReview(ID, { status: "great" as "approved" })).ok).toBe(false);
    expect((await updateReview(ID, {})).ok).toBe(false);
    expect((await updateReview("x", { status: "approved" })).ok).toBe(false);
  });

  it("writes a CSV no spreadsheet runs as a formula", () => {
    expect(toCsv([["Email", "Date"], ["=cmd@x.com", "a,b"], ['q"q', "+1"]])).toBe('﻿"Email","Date"\r\n"\'=cmd@x.com","a,b"\r\n"q""q","\'+1"\r\n');
  });
});
