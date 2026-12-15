import { describe, expect, it, vi } from "vitest";

const m = vi.hoisted(() => ({ calls: [] as unknown[][] }));
vi.mock("@/lib/auth/session", () => ({ requireAdmin: vi.fn(), getAdmin: vi.fn() }));
vi.mock("@/lib/supabase/admin", () => ({
  adminClient: () => ({
    from: () => {
      const own: unknown[][] = [];
      const c: Record<string, unknown> = { then: (f: (v: unknown) => unknown) => Promise.resolve({ data: [], count: 2, error: null }).then(f) };
      for (const k of ["select", "or", "eq", "is", "not", "gte", "lte", "order", "range", "limit"]) c[k] = (...a: unknown[]) => { own.push([k, ...a]); m.calls.push([k, ...a]); return c; };
      return c;
    },
  }),
}));

import { courierText } from "@/lib/admin/courier";
import { listOrders, NO_ORDER_FILTER } from "@/lib/admin/orders";

const run = async (change: object) => {
  m.calls = [];
  await listOrders({ ...NO_ORDER_FILTER, status: null, page: 1, ...change });
  return m.calls;
};

describe("order filters", () => {
  it("apply to the list and to the count of every status", async () => {
    const calls = await run({ district: "ঢাকা", min: "500", max: "2000" });
    for (const want of [["eq", "district", "ঢাকা"], ["gte", "total", 500], ["lte", "total", 2000]]) expect(calls.filter((c) => JSON.stringify(c) === JSON.stringify(want))).toHaveLength(6);
  });

  it("tell account orders from guest orders", async () => {
    expect(await run({ who: "guest" })).toContainEqual(["is", "user_id", null]);
    expect(await run({ who: "member" })).toContainEqual(["not", "user_id", "is", null]);
  });

  it("ignore values that make no sense", async () => {
    const calls = await run({ min: "abc", max: "-5", who: "x", sort: "drop" });
    expect(calls.some((c) => ["gte", "lte", "is", "not"].includes(String(c[0])))).toBe(false);
    expect(calls).toContainEqual(["order", "created_at", { ascending: false }]);
  });

  it("sort by amount", async () => {
    expect(await run({ sort: "high" })).toContainEqual(["order", "total", { ascending: false }]);
  });
});

it("writes what a courier asks for", () => {
  const text = courierText({ orderNumber: "NDK-1", customerName: "রহিম", phone: "01711111111", address: "বাড়ি 5", upazila: "সাভার", district: "ঢাকা", total: 1250, note: "বিকেলে দেবেন", items: [{ name: "মধু", variantLabel: "500g", qty: 2 }, { name: "ছাতা", qty: 1 }] });
  expect(text).toBe("অর্ডার: NDK-1\nনাম: রহিম\nমোবাইল: 01711111111\nঠিকানা: বাড়ি 5, সাভার, ঢাকা\nপণ্য: মধু (500g) × 2, ছাতা × 1\nনেবেন (COD): ৳1,250\nনোট: বিকেলে দেবেন");
});
