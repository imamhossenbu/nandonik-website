import { describe, expect, it } from "vitest";
import { SHOP } from "../../fixtures/shop";
import { categoryBreakdown, getOrderStats, monthlySpending, savedAddresses } from "@/lib/orders/stats";
import { makeOrder } from "../../components/orders/fixtures";

const item = (productId: string, qty: number, price = 100) => ({ productId, variantId: null, slug: productId, name: productId, image: "/x.jpg", price, stock: 9, qty });

describe("order stats", () => {
  const orders = [
    makeOrder({ id: "a", createdAt: "2026-12-02T10:00:00.000Z", status: "pending", total: 760, items: [item("p-honey-litchi", 1, 700)] }),
    makeOrder({ id: "b", createdAt: "2026-11-15T10:00:00.000Z", status: "delivered", total: 1360, items: [item("p-attar-mishk-amber", 2, 650)] }),
    makeOrder({ id: "c", createdAt: "2026-10-01T10:00:00.000Z", status: "cancelled", total: 500, items: [item("p-fan-clip", 1, 440)] }),
  ];

  it("counts orders, spending (without cancelled), active orders and items", () => {
    expect(getOrderStats(orders)).toEqual({ count: 3, spent: 2120, active: 1, items: 3 });
  });

  it("totals spending per month for the last N months, oldest first, skipping cancelled", () => {
    const m = monthlySpending(orders, new Date("2026-12-14T00:00:00.000Z"), 3);
    expect(m.map((x) => x.total)).toEqual([0, 1360, 760]);
    expect(m.map((x) => x.label)).toEqual(["অক্টো", "নভে", "ডিসে"]);
  });

  it("breaks purchases down by category, largest first", () => {
    const b = categoryBreakdown(orders, SHOP);
    expect(b.map((x) => [x.name, x.qty])).toEqual([["আতর", 2], ["মধু", 1]]);
  });

  it("collects distinct delivery addresses, newest first", () => {
    const a = savedAddresses([
      makeOrder({ id: "1", createdAt: "2026-12-02T10:00:00.000Z", district: "খুলনা", upazila: "দাকোপ", address: "বাড়ি 1" }),
      makeOrder({ id: "2", createdAt: "2026-11-02T10:00:00.000Z", district: "খুলনা", upazila: "দাকোপ", address: "বাড়ি 1" }),
      makeOrder({ id: "3", createdAt: "2026-10-02T10:00:00.000Z", district: "ঢাকা", upazila: "ধানমন্ডি", address: "রোড 5" }),
    ]);
    expect(a.map((x) => x.address)).toEqual(["বাড়ি 1", "রোড 5"]);
    expect(a[0]).toMatchObject({ district: "খুলনা", upazila: "দাকোপ", timesUsed: 2 });
  });
});
