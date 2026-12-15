import { beforeEach, describe, expect, it, vi } from "vitest";
const m = vi.hoisted(() => ({ admin: null as { id: string } | null, from: vi.fn() }));
vi.mock("@/lib/auth/session", () => ({ getAdmin: async () => m.admin, requireAdmin: vi.fn() }));
vi.mock("@/lib/supabase/admin", () => ({ adminClient: () => ({ from: m.from }) }));
import { addToOptionSet, deleteOptionSet, saveOptionSet } from "@/lib/admin/actions/options";

const id = "6f1c1e5e-6d1e-4c38-9a0c-0d0f5c3c2b11";
const set = { id: null, kind: "color" as const, name: "রং", items: [{ name: "কালো", hex: "#111111" }] };
let chain: Record<string, ReturnType<typeof vi.fn>>;
const answer = (result: object) => {
  chain = { then: vi.fn((f: (v: unknown) => unknown) => Promise.resolve(result).then(f)) };
  for (const k of ["insert", "update", "delete", "eq", "select", "maybeSingle"]) chain[k] = vi.fn(() => chain);
  m.from.mockReset().mockReturnValue(chain);
};
beforeEach(() => { m.admin = { id: "a" }; answer({ data: [{ id }], error: null }); });

describe("option sets", () => {
  it("refuse anyone who is not an admin", async () => {
    m.admin = null;
    for (const r of [await saveOptionSet(set), await addToOptionSet(id, []), await deleteOptionSet(id)]) expect(r.ok).toBe(false);
    expect(m.from).not.toHaveBeenCalled();
  });
  it("say it under the name when the name is taken, and when the list is gone", async () => {
    answer({ data: null, error: { code: "23505", message: "x" } });
    expect(await saveOptionSet(set)).toMatchObject({ ok: false, fields: { name: expect.any(String) } });
    answer({ data: [], error: null });
    expect((await saveOptionSet({ ...set, id })).ok).toBe(false);
  });
  it("add only what the list does not have yet", async () => {
    answer({ data: { ...set, id, length: 1 }, error: null });
    expect((await addToOptionSet(id, [{ name: " কালো ", hex: "#000000" }, { name: "লাল", hex: "#dc2626" }])).ok).toBe(true);
    expect(chain.update).toHaveBeenCalledWith({ name: "রং", items: [{ name: "কালো", hex: "#111111" }, { name: "লাল", hex: "#dc2626" }] });
  });
});
