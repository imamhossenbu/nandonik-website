import { beforeEach, describe, expect, it, vi } from "vitest";

const m = vi.hoisted(() => ({ admin: null as { id: string } | null, rpc: vi.fn(), from: vi.fn(), updateTag: vi.fn(), ask: vi.fn() }));
vi.mock("@/lib/auth/session", () => ({ getAdmin: async () => m.admin, requireAdmin: vi.fn() }));
vi.mock("@/lib/supabase/admin", () => ({ adminClient: () => ({ rpc: m.rpc, from: m.from }) }));
vi.mock("next/server", () => ({ after: (fn: () => unknown) => fn() }));
vi.mock("@/lib/site-url", () => ({ siteUrl: async () => "https://shop.test" }));
vi.mock("@/lib/admin/review-request", () => ({ askForReview: m.ask }));
vi.mock("next/cache", () => ({ updateTag: m.updateTag }));

import { changeStatus, editOrder, saveNote } from "@/lib/admin/actions/orders";
import { markRead } from "@/lib/admin/actions/messages";

const id = "3f0f7f4e-7f0f-4a51-9c53-0d3f1f0f7f4e";
const patch = { customerName: "রহিম উদ্দিন", phone: "০১৭১২৩৪৫৬৭৮", district: "ঢাকা", upazila: "ধানমন্ডি", address: "বাড়ি 12, রোড 5", items: [{ id, qty: 2 }] };

beforeEach(() => {
  m.admin = { id: "a1" };
  m.rpc.mockReset().mockResolvedValue({ data: { ok: true }, error: null });
  m.from.mockReset();
  m.updateTag.mockReset();
});

describe("admin order actions", () => {
  it("refuse anyone who is not an admin before touching data", async () => {
    m.admin = null;
    for (const r of [await changeStatus(id, "pending", "confirmed"), await editOrder(id, patch), await saveNote(id, "x"), await markRead(id, true)]) expect(r.ok).toBe(false);
    expect(m.rpc).not.toHaveBeenCalled();
    expect(m.from).not.toHaveBeenCalled();
  });
  it("moves an order on and records who did it", async () => {
    expect(await changeStatus(id, "pending", "confirmed")).toMatchObject({ ok: true });
    expect(m.rpc).toHaveBeenCalledWith("set_order_status", { p_order: id, p_from: "pending", p_to: "confirmed", p_actor: "a1", p_reason: null });
    expect(m.updateTag).not.toHaveBeenCalled();
  });
  it("asks for a review once the order is delivered, and only then", async () => {
    m.ask.mockReset();
    await changeStatus(id, "confirmed", "shipped");
    m.rpc.mockResolvedValueOnce({ data: { ok: false, reason: "stale", status: "delivered" }, error: null });
    await changeStatus(id, "shipped", "delivered");
    expect(m.ask).not.toHaveBeenCalled();
    await changeStatus(id, "shipped", "delivered");
    expect(m.ask.mock.calls).toEqual([[id, "https://shop.test"]]);
  });
  it("says what state the order is really in when another tab was faster", async () => {
    m.rpc.mockResolvedValue({ data: { ok: false, reason: "stale", status: "cancelled" }, error: null });
    const r = await changeStatus(id, "pending", "confirmed");
    expect(!r.ok && r.error).toContain("বাতিল");
  });
  it("needs a reason to cancel, and puts the stock back on the site", async () => {
    expect((await changeStatus(id, "pending", "cancelled", "  ")).ok).toBe(false);
    expect(m.rpc).not.toHaveBeenCalled();
    expect((await changeStatus(id, "pending", "cancelled", "ফোন ধরেননি")).ok).toBe(true);
    expect(m.updateTag).toHaveBeenCalledWith("catalog");
  });
  it("edits with normalised details and names the product that ran out", async () => {
    expect((await editOrder(id, patch)).ok).toBe(true);
    expect(m.rpc.mock.calls[0][1].p_patch).toMatchObject({ phone: "01712345678", items: [{ id, qty: 2 }] });
    m.rpc.mockResolvedValue({ data: { ok: false, reason: "stock", name: "গোলাপ আতর" }, error: null });
    const r = await editOrder(id, patch);
    expect(!r.ok && r.error).toContain("গোলাপ আতর");
    expect((await editOrder(id, { ...patch, phone: "123" })).ok).toBe(false);
  });
});
