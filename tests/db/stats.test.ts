import { expect, test } from "vitest";
import { makeOrder, makeProduct, refused, withTx, type Query } from "./helpers";

type Stats = {
  sales: number; orders: number; previousSales: number; previousOrders: number; pending: number; unread: number;
  series: { key: string; total: number; orders: number }[];
  best: { productId: string; name: string; qty: number; sales: number }[];
  low: { productId: string; label: string | null; stock: number }[]; lowCount: number;
};
// A year without real orders, so the totals are only this test's rows.
const NOW = "2031-03-10T06:00:00Z"; // 12 noon in Dhaka
const stats = async (q: Query, days: number) => (await q<{ r: Stats }>("select public.admin_stats($1, $2) r", [days, NOW]))[0].r;
const orderAt = async (q: Query, at: string, status = "pending") => {
  const id = await makeOrder(q, null);
  await q("update public.orders set created_at = $2, status = $3::public.order_status where id = $1", [id, at, status]);
  return id;
};

test("days follow the clock in Dhaka, and empty days are 0", () =>
  withTx(async (q) => {
    await orderAt(q, "2031-03-08T17:30:00Z"); // 11:30 pm on the 8th
    await orderAt(q, "2031-03-08T23:30:00Z"); // 5:30 am on the 9th
    const s = await stats(q, 7);
    expect(s.series.map((d) => d.key)).toEqual(["2031-03-04", "2031-03-05", "2031-03-06", "2031-03-07", "2031-03-08", "2031-03-09", "2031-03-10"]);
    expect(s.series.map((d) => d.orders)).toEqual([0, 0, 0, 0, 1, 1, 0]);
    expect(s).toMatchObject({ sales: 320, orders: 2 });
  }));

test("cancelled orders are not sales", () =>
  withTx(async (q) => {
    await orderAt(q, "2031-03-10T02:00:00Z", "delivered");
    await orderAt(q, "2031-03-10T03:00:00Z", "cancelled");
    expect(await stats(q, 1)).toMatchObject({ sales: 160, orders: 1 });
  }));

test("today is shown by hour and compared with the same hours yesterday", () =>
  withTx(async (q) => {
    await orderAt(q, "2031-03-10T02:10:00Z"); // 8:10 am
    await orderAt(q, "2031-03-09T02:10:00Z"); // yesterday 8:10 am
    await orderAt(q, "2031-03-09T10:00:00Z"); // yesterday 4 pm: later than now
    const s = await stats(q, 1);
    expect(s.series).toHaveLength(24);
    expect(s.series[8]).toEqual({ key: "08", total: 160, orders: 1 });
    expect(s).toMatchObject({ orders: 1, previousOrders: 1, previousSales: 160 });
  }));

test("best sellers and low stock", () =>
  withTx(async (q) => {
    const low = await makeProduct(q, { stock: 5 });
    const enough = await makeProduct(q, { stock: 6 });
    const hidden = await makeProduct(q, { stock: 0, visible: false });
    const id = await orderAt(q, "2031-03-10T02:00:00Z");
    await q("insert into public.order_items (order_id, product_id, name, price, qty) values ($1, $2, 'বিক্রি হওয়া', 100, 3)", [id, low]);
    const s = await stats(q, 1);
    expect(s.best[0]).toMatchObject({ productId: low, name: "বিক্রি হওয়া", qty: 3, sales: 300 });
    const all = await q<{ id: string }>("select product_id id from public.low_stock()");
    const ids = all.map((r) => r.id);
    expect(ids).toContain(low);
    expect(ids).not.toContain(enough);
    expect(ids).not.toContain(hidden);
    expect(s.lowCount).toBe(all.length);
  }));

test("only the server can read the figures", () =>
  withTx(async (q, as) => {
    for (const role of ["anon", "authenticated"] as const) {
      await as(role);
      expect(await refused(q, "select public.admin_stats(7)")).toMatch(/permission denied/);
      expect(await refused(q, "select * from public.low_stock()")).toMatch(/permission denied/);
    }
  }));
