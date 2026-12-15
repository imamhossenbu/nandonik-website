import { describe, expect, it } from "vitest";
import { byWeek, toPeriod } from "@/lib/admin/period";
import { pickProducts, pickStock } from "@/lib/admin/pick";
import type { AdminProduct, StockRow } from "@/lib/admin/catalog";

const NOW = Date.parse("2026-12-15T10:00:00+06:00");

describe("dashboard period", () => {
  it("shows the last seven days until something is picked", () => {
    expect(toPeriod({}, NOW)).toEqual({ from: "2026-12-09", to: "2026-12-15", days: 7, until: new Date(NOW).toISOString() });
  });

  it("ends a past period at midnight in Dhaka", () => {
    expect(toPeriod({ from: "2026-12-01", to: "2026-12-10" }, NOW)).toEqual({ from: "2026-12-01", to: "2026-12-10", days: 10, until: "2026-12-10T17:59:59.999Z" });
  });

  it("stays within today and one year, and ignores nonsense", () => {
    expect(toPeriod({ from: "2020-01-01", to: "2030-01-01" }, NOW)).toMatchObject({ to: "2026-12-15", days: 366 });
    expect(toPeriod({ from: "2026-12-10", to: "2026-12-01" }, NOW).days).toBe(7);
    expect(toPeriod({ from: "2026-13-45", to: "x" }, NOW).days).toBe(7);
    expect(toPeriod({ from: "2027-01-01", to: "2027-01-05" }, NOW).days).toBe(7);
  });

  it("adds days up into weeks", () => {
    const days = Array.from({ length: 10 }, (_, i) => ({ key: `2026-12-${String(i + 1).padStart(2, "0")}`, total: 10, orders: 1 }));
    expect(byWeek(days)).toEqual([{ key: "2026-12-01", end: "2026-12-07", total: 70, orders: 7 }, { key: "2026-12-08", end: "2026-12-10", total: 30, orders: 3 }]);
  });
});

describe("admin list filters", () => {
  const p = (id: string, o: Partial<AdminProduct>) => ({ id, name: id, categoryId: "c1", price: 100, priceNow: 100, stock: 10, low: false, visible: true, offer: null, ...o }) as AdminProduct;
  const list = [p("a", { stock: 0, priceNow: 300 }), p("b", { low: true, stock: 2, offer: { state: "running" } as AdminProduct["offer"] }), p("c", { categoryId: "c2", priceNow: 50, offer: { state: "ended" } as AdminProduct["offer"] })];
  const ids = (f: object) => pickProducts(list, { category: "", stock: "", offer: "", sort: "", ...f }).map((x) => x.id);

  it("pick products by stock, offer and category, and sort them", () => {
    expect(ids({ stock: "out" })).toEqual(["a"]);
    expect(ids({ stock: "low" })).toEqual(["b"]);
    expect(ids({ offer: "yes" })).toEqual(["b"]);
    expect(ids({ offer: "no" })).toEqual(["a", "c"]);
    expect(ids({ category: "c2" })).toEqual(["c"]);
    expect(ids({ sort: "cheap" })).toEqual(["c", "b", "a"]);
    expect(ids({ sort: "stock" })).toEqual(["a", "b", "c"]);
    expect(ids({})).toEqual(["a", "b", "c"]);
  });

  it("sort stock by what sells", () => {
    const rows = [{ name: "x", category: "মধু", stock: 5, sold: 1 }, { name: "y", category: "আতর", stock: 1, sold: 9 }] as StockRow[];
    expect(pickStock(rows, { category: "", sort: "sold" }).map((r) => r.name)).toEqual(["y", "x"]);
    expect(pickStock(rows, { category: "মধু", sort: "" }).map((r) => r.name)).toEqual(["x"]);
  });
});
