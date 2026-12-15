// @vitest-environment node
import { beforeEach, describe, expect, it, vi } from "vitest";
import { makeOrder } from "../../components/orders/fixtures";

const h = vi.hoisted(() => ({ rpc: vi.fn(), mail: vi.fn(), limit: vi.fn(), in: vi.fn(), updateTag: vi.fn(), found: [] as unknown[], user: null as null | { id: string; email: string } }));
vi.mock("next/cache", () => ({ updateTag: h.updateTag }));
vi.mock("next/server", () => ({ after: (fn: () => Promise<void>) => fn() }));
vi.mock("@/lib/email/send", () => ({ sendMail: h.mail }));
vi.mock("@/lib/rate-limit", () => ({ allow: h.limit, clientIp: async () => "1.1.1.1" }));
vi.mock("@/lib/auth/session", () => ({ getSessionUser: async () => h.user }));
vi.mock("@/lib/supabase/server", () => ({ serverClient: vi.fn() }));
vi.mock("@/lib/supabase/admin", () => ({
  adminClient: () => ({
    rpc: h.rpc,
    from: (t: string) => ({ select: () => ({ single: async () => ({ data: { alert_email: "owner@example.com" } }), in: async (...a: unknown[]) => (h.in(...a), { data: t === "orders" ? h.found : [], error: null }) }) }),
  }),
}));

import { loadDeviceOrders, placeOrder, trackOrder } from "@/lib/actions/orders";

const input = {
  checkoutKey: "6f1c1e5e-6d1e-4c38-9a0c-0d0f5c3c2b11", customerName: "রহিম উদ্দিন", phone: "০১৭১২৩৪৫৬৭৮", district: "ঢাকা", upazila: "ধানমন্ডি", address: "বাড়ি ১২, রোড ৫, ধানমন্ডি", note: "",
  items: [{ productId: "p1", variantId: null, qty: 1, seenPrice: 100 }],
};

beforeEach(() => {
  vi.resetAllMocks();
  h.limit.mockResolvedValue(true);
  h.user = null;
  h.found = [];
  h.rpc.mockResolvedValue({ data: { ok: true, order: makeOrder() }, error: null });
});

describe("placeOrder", () => {
  it("sends the checked details to the database, never a total", async () => {
    expect((await placeOrder(input)).ok).toBe(true);
    const [fn, args] = h.rpc.mock.calls[0];
    expect(fn).toBe("place_order");
    expect(args.p_user).toBeNull();
    expect(args.p).toMatchObject({ phone: "01712345678", items: input.items });
    expect(JSON.stringify(args)).not.toContain("total");
    expect(h.updateTag).toHaveBeenCalledWith("catalog");
  });

  it("still succeeds when the alert email fails", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    h.mail.mockRejectedValue(new Error("smtp down"));
    expect((await placeOrder(input)).ok).toBe(true);
    expect(h.mail).toHaveBeenCalledWith(expect.objectContaining({ to: "owner@example.com", subject: expect.stringContaining("NDK-123456") }));
  });

  it("does not alert twice for a repeated request", async () => {
    h.rpc.mockResolvedValue({ data: { ok: true, repeat: true, order: makeOrder() }, error: null });
    await placeOrder(input);
    expect(h.mail).not.toHaveBeenCalled();
  });

  it("escapes what the customer typed in the alert", async () => {
    h.rpc.mockResolvedValue({ data: { ok: true, order: makeOrder({ customerName: "<img src=x>" }) }, error: null });
    await placeOrder(input);
    expect(h.mail.mock.calls[0][0].html).not.toContain("<img");
  });

  it("passes on changed lines", async () => {
    const lines = [{ productId: "p1", variantId: null, price: 120, stock: 3, available: true }];
    h.rpc.mockResolvedValue({ data: { ok: false, reason: "changed", lines }, error: null });
    expect(await placeOrder(input)).toEqual({ ok: false, reason: "changed", lines });
  });

  it("explains the hourly limit", async () => {
    h.rpc.mockResolvedValue({ data: { ok: false, reason: "rate_limited" }, error: null });
    expect(await placeOrder(input)).toMatchObject({ ok: false, reason: "error", error: expect.stringContaining("অনেক") });
  });

  it("refuses a bad address without calling the database", async () => {
    expect((await placeOrder({ ...input, district: "লন্ডন" })).ok).toBe(false);
    expect(h.rpc).not.toHaveBeenCalled();
  });
});

describe("trackOrder", () => {
  it("forgives case, spaces and Bangla digits", async () => {
    await trackOrder(" ndk-১২৩ ৪৫৬ ", "+880 1712-345678");
    expect(h.rpc).toHaveBeenCalledWith("track_order", { p_number: "NDK-123456", p_phone: "01712345678", p_ip: "1.1.1.1" });
  });
});

describe("loadDeviceOrders", () => {
  const id = "6f1c1e5e-6d1e-4c38-9a0c-0d0f5c3c2b11";
  it("finds an order by its secret id, also after the shop corrected the mobile", async () => {
    h.found = [{ id, order_number: "NDK-111111", phone: "01899999999", images: [], order_items: [], order_status_history: [] }];
    expect((await loadDeviceOrders([id])).map((o) => o.phone)).toEqual(["01899999999"]);
    expect(h.in).toHaveBeenCalledWith("id", [id]);
  });

  it("does not look up order numbers, which can be guessed", async () => {
    expect(await loadDeviceOrders(["NDK-111111"])).toEqual([]);
    expect(h.in).not.toHaveBeenCalled();
  });

  it("stops after too many lookups", async () => {
    h.limit.mockResolvedValue(false);
    expect(await loadDeviceOrders([id])).toEqual([]);
    expect(h.in).not.toHaveBeenCalled();
  });
});
