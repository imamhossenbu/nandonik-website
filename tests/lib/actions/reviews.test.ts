// @vitest-environment node
import { beforeEach, describe, expect, it, vi } from "vitest";

const h = vi.hoisted(() => ({ rpc: vi.fn(), upsert: vi.fn(), limit: vi.fn(), tag: vi.fn(), user: { current: null as null | { id: string; email: string } }, orders: vi.fn(), bought: vi.fn(), reviews: vi.fn() }));
vi.mock("next/cache", () => ({ updateTag: h.tag }));
vi.mock("@/lib/rate-limit", () => ({ allow: h.limit, clientIp: async () => "1.1.1.1" }));
vi.mock("@/lib/auth/session", () => ({ getSessionUser: async () => h.user.current }));
vi.mock("@/lib/supabase/admin", () => ({
  adminClient: () => ({
    rpc: h.rpc,
    from: (t: string) =>
      t === "orders" ? { select: () => ({ eq: (c: string) => (c === "id" ? { maybeSingle: h.orders } : { neq: () => ({ or: h.bought }) }) }) } : t === "reviews" ? { select: () => ({ eq: (...a: unknown[]) => (a[0] === "order_id" ? h.reviews(...a) : { in: h.reviews }) }) } : { upsert: h.upsert },
  }),
}));

import { findMyPurchase, myReviews, sendReview } from "@/lib/actions/reviews";
import { subscribe } from "@/lib/actions/newsletter";

const ORDER = "11111111-1111-4111-8111-111111111111";
const input = { orderId: ORDER, productId: "p1", rating: 5, body: "খুব ভালো পণ্য" };
beforeEach(() => {
  vi.resetAllMocks();
  h.limit.mockResolvedValue(true);
  h.rpc.mockResolvedValue({ data: { ok: true }, error: null });
  h.upsert.mockResolvedValue({ error: null });
  h.user.current = null;
});

describe("sendReview", () => {
  it("lets the database decide who bought what, with the visitor from the session", async () => {
    h.user.current = { id: "u1", email: "a@b.co" };
    expect((await sendReview(input)).ok).toBe(true);
    expect(h.rpc).toHaveBeenCalledWith("add_review", { p_user: "u1", p_order: ORDER, p_product: "p1", p_rating: 5, p_body: "খুব ভালো পণ্য" });
    // An edited review leaves the site until it is approved again.
    expect(h.tag).toHaveBeenCalledWith("reviews");
  });
  it("explains a refusal, and asks for stars and words first", async () => {
    h.rpc.mockResolvedValue({ data: { ok: false, reason: "order" }, error: null });
    expect(await sendReview(input)).toMatchObject({ ok: false, error: expect.stringContaining("ডেলিভারি") });
    expect(await sendReview({ ...input, rating: 0 })).toMatchObject({ ok: false, fields: { rating: expect.any(String) } });
    expect(await sendReview({ ...input, body: " " })).toMatchObject({ ok: false, fields: { body: expect.any(String) } });
    expect(h.rpc).toHaveBeenCalledTimes(1);
  });
});

describe("myReviews", () => {
  it("shows an account's order only to that account", async () => {
    h.orders.mockResolvedValue({ data: { user_id: "u1" } });
    h.reviews.mockResolvedValue({ data: [{ product_id: "p1", rating: 4, body: "ভালো", status: "pending" }] });
    expect(await myReviews(ORDER)).toEqual([]);
    h.user.current = { id: "u1", email: "" };
    expect(await myReviews(ORDER)).toEqual([{ productId: "p1", rating: 4, body: "ভালো", status: "pending" }]);
    expect(await myReviews("x")).toEqual([]);
  });
});

describe("findMyPurchase", () => {
  const order = (id: string, status: string, created_at = "2026-12-01") => ({ id, status, created_at });
  const OTHER = "22222222-2222-4222-8222-222222222222";
  beforeEach(() => h.reviews.mockResolvedValue({ data: [], error: null }));

  it("looks only at the visitor's own orders, and at guest orders this device holds", async () => {
    h.bought.mockResolvedValue({ data: [order(ORDER, "delivered")], error: null });
    h.user.current = { id: OTHER, email: "" };
    expect(await findMyPurchase("p1", [ORDER, "x),user_id.not.is.null"])).toEqual({ state: "ready", orderId: ORDER, mine: null });
    expect(h.bought).toHaveBeenCalledWith(`user_id.eq.${OTHER},and(user_id.is.null,id.in.(${ORDER}))`);
  });
  it("asks nothing of the database for a stranger without orders", async () => {
    expect(await findMyPurchase("p1", [])).toEqual({ state: "none", signedIn: false });
    expect(h.bought).not.toHaveBeenCalled();
  });
  it("says when the product is still on its way", async () => {
    h.bought.mockResolvedValue({ data: [order(ORDER, "shipped")], error: null });
    expect(await findMyPurchase("p1", [ORDER])).toEqual({ state: "waiting" });
  });
  it("opens the review already written instead of starting a second one", async () => {
    h.bought.mockResolvedValue({ data: [order(ORDER, "delivered", "2026-12-05"), order(OTHER, "delivered", "2026-12-01")], error: null });
    h.reviews.mockResolvedValue({ data: [{ order_id: OTHER, product_id: "p1", rating: 4, body: "ভালো", status: "approved" }], error: null });
    expect(await findMyPurchase("p1", [ORDER, OTHER])).toEqual({ state: "ready", orderId: OTHER, mine: { productId: "p1", rating: 4, body: "ভালো", status: "approved" } });
  });
});

describe("subscribe", () => {
  it("stores the address once and never says whether it was there already", async () => {
    expect(await subscribe(" Rahim@Example.com ")).toEqual({ ok: true, data: null });
    expect(h.upsert).toHaveBeenCalledWith({ email: "rahim@example.com" }, { onConflict: "email", ignoreDuplicates: true });
  });
  it("refuses a wrong address and a flood", async () => {
    expect((await subscribe("x")).ok).toBe(false);
    h.limit.mockResolvedValue(false);
    expect((await subscribe("a@b.co")).ok).toBe(false);
    expect(h.upsert).not.toHaveBeenCalled();
  });
});
