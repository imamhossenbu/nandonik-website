import { randomUUID } from "node:crypto";
import { expect, test } from "vitest";
import { connect, makeProduct, makeUser, refused, withTx, type Query } from "./helpers";

type Json = Record<string, any>; // eslint-disable-line @typescript-eslint/no-explicit-any

let n = 0;
const phone = () => `017${String(Date.now() % 1e5).padStart(5, "0")}${String(n++ % 1000).padStart(3, "0")}`;
const item = (productId: string, qty = 1, seenPrice = 100, variantId: string | null = null) => ({ productId, variantId, qty, seenPrice });
const input = (items: Json[], o: Json = {}) => ({
  checkoutKey: randomUUID(), customerName: "রহিম উদ্দিন", phone: phone(), district: "ঢাকা", upazila: "সাভার", address: "বাড়ি ১, রোড ২", note: "", items, ...o,
});
const call = async (q: Query, fn: string, ...args: unknown[]): Promise<Json> => {
  const [row] = await q<{ r: Json }>(`select public.${fn}(${args.map((_, i) => `$${i + 1}`).join(",")}) as r`, args);
  return row.r;
};
const place = (q: Query, p: Json, user: string | null = null, ip: string = randomUUID()) => call(q, "place_order", JSON.stringify(p), user, ip);
const stock = async (q: Query, id: string) => (await q<{ stock: number }>("select stock from public.products where id = $1", [id]))[0].stock;
const count = async (q: Query) => (await q<{ c: number }>("select count(*)::int c from public.orders"))[0].c;
const setStatus = (q: Query, id: string, from: string, to: string, reason: string | null = null) => call(q, "set_order_status", id, from, to, null, reason);

test("totals use database prices and the delivery zone", () =>
  withTx(async (q) => {
    const p = await makeProduct(q, { price: 100 });
    const inside = await place(q, input([item(p, 2)]));
    expect(inside.order).toMatchObject({ subtotal: 200, deliveryCharge: 60, total: 260, status: "pending", deliveryZone: "inside_dhaka" });
    expect(inside.order.orderNumber).toMatch(/^NDK-\d{6}$/);
    expect(inside.order.items[0]).toMatchObject({ name: "টেস্ট পণ্য", price: 100, qty: 2 });
    const outside = await place(q, input([item(p)], { district: "সিলেট" }));
    expect(outside.order).toMatchObject({ deliveryCharge: 120, total: 220, deliveryZone: "outside_dhaka" });
    expect(await stock(q, p)).toBe(7);
  }));

test("a changed price makes no order", () =>
  withTx(async (q) => {
    const p = await makeProduct(q, { price: 100 });
    const before = await count(q);
    const r = await place(q, input([item(p, 1, 1)]));
    expect(r).toMatchObject({ ok: false, reason: "changed", lines: [{ productId: p, price: 100, available: true }] });
    expect(await count(q)).toBe(before);
    expect(await stock(q, p)).toBe(10);
  }));

test("asking for more than is in stock reports the stock", () =>
  withTx(async (q) => {
    const p = await makeProduct(q, { stock: 2 });
    expect(await place(q, input([item(p, 3)]))).toMatchObject({ ok: false, reason: "changed", lines: [{ stock: 2 }] });
  }));

test("the same product on two lines cannot exceed stock together", () =>
  withTx(async (q) => {
    const p = await makeProduct(q, { stock: 3 });
    expect((await place(q, input([item(p, 2), item(p, 2)]))).ok).toBe(false);
    expect(await stock(q, p)).toBe(3);
  }));

test("hidden and unknown products are reported as unavailable", () =>
  withTx(async (q) => {
    const p = await makeProduct(q, { visible: false });
    const r = await place(q, input([item(p), item("no-such-product")]));
    expect(r.lines.map((l: Json) => l.available)).toEqual([false, false]);
  }));

test("a product with variants cannot be ordered without choosing one", () =>
  withTx(async (q) => {
    const p = await makeProduct(q);
    await q("insert into public.product_variants (id, product_id, label, price, stock) values ($1 || '-v', $1, 'লাল', 150, 4)", [p]);
    expect((await place(q, input([item(p)]))).lines[0].available).toBe(false);
    const ok = await place(q, input([item(p, 1, 150, `${p}-v`)]));
    expect(ok.order.items[0]).toMatchObject({ variantLabel: "লাল", price: 150 });
  }));

test.each([0, -1, 1.5])("quantity %s is refused", (qty) =>
  withTx(async (q) => {
    const p = await makeProduct(q);
    expect(await refused(q, "select public.place_order($1, null, 'ip')", [JSON.stringify(input([item(p, qty)]))])).toBe("invalid quantity");
  }));

test("an empty order is refused", () =>
  withTx(async (q) => {
    expect(await refused(q, "select public.place_order($1, null, 'ip')", [JSON.stringify(input([]))])).toBe("invalid items");
  }));

test("a repeated checkout returns the first order", () =>
  withTx(async (q) => {
    const p = await makeProduct(q);
    const same = input([item(p)]);
    const [a, b] = [await place(q, same), await place(q, same)];
    expect(b.order.id).toBe(a.order.id);
    expect(await stock(q, p)).toBe(9);
  }));

test("the sixth order from a mobile in an hour is stopped", () =>
  withTx(async (q) => {
    const p = await makeProduct(q, { stock: 50 });
    const ph = phone();
    for (let i = 0; i < 5; i++) expect((await place(q, input([item(p)], { phone: ph }))).ok).toBe(true);
    expect(await place(q, input([item(p)], { phone: ph }))).toEqual({ ok: false, reason: "rate_limited" });
  }));

test("the eleventh order from an address in an hour is stopped", () =>
  withTx(async (q) => {
    const p = await makeProduct(q, { stock: 50 });
    for (let i = 0; i < 10; i++) expect((await place(q, input([item(p)]), null, "1.1.1.1")).ok).toBe(true);
    expect((await place(q, input([item(p)]), null, "1.1.1.1")).reason).toBe("rate_limited");
  }));

test("cancelling returns stock once", () =>
  withTx(async (q) => {
    const p = await makeProduct(q);
    const { order } = await place(q, input([item(p, 4)]));
    expect(await stock(q, p)).toBe(6);
    expect(await setStatus(q, order.id, "pending", "cancelled", "ক্রেতা নিতে চান না")).toMatchObject({ ok: true });
    expect(await stock(q, p)).toBe(10);
    expect(await setStatus(q, order.id, "pending", "cancelled", "আবার")).toMatchObject({ ok: false, reason: "stale", status: "cancelled" });
    expect(await stock(q, p)).toBe(10);
  }));

test("status moves one step at a time and delivered is final", () =>
  withTx(async (q) => {
    const p = await makeProduct(q);
    const { order } = await place(q, input([item(p)]));
    expect(await setStatus(q, order.id, "pending", "delivered")).toMatchObject({ ok: false, reason: "not_allowed" });
    for (const [a, b] of [["pending", "confirmed"], ["confirmed", "shipped"], ["shipped", "delivered"]]) expect((await setStatus(q, order.id, a, b)).ok).toBe(true);
    expect(await setStatus(q, order.id, "delivered", "cancelled", "x")).toMatchObject({ ok: false, reason: "not_allowed" });
    const h = await q<{ status: string }>("select status from public.order_status_history where order_id = $1 order by id", [order.id]);
    expect(h.map((x) => x.status)).toEqual(["pending", "confirmed", "shipped", "delivered"]);
  }));

const edit = (q: Query, id: string, patch: Json) => call(q, "edit_order", id, JSON.stringify(patch), null);

test("lowering a quantity returns stock and keeps the ordered price", () =>
  withTx(async (q) => {
    const p = await makeProduct(q, { price: 100 });
    const { order } = await place(q, input([item(p, 2)]));
    await q("update public.products set base_price = 500 where id = $1", [p]);
    const r = await edit(q, order.id, { items: [{ id: order.items[0].id, qty: 1 }] });
    expect(r.order).toMatchObject({ subtotal: 100, total: 160 });
    expect(await stock(q, p)).toBe(9);
  }));

test("raising a quantity needs stock", () =>
  withTx(async (q) => {
    const p = await makeProduct(q, { stock: 3 });
    const { order } = await place(q, input([item(p, 2)]));
    expect(await edit(q, order.id, { items: [{ id: order.items[0].id, qty: 4 }] })).toMatchObject({ ok: false, reason: "stock" });
    expect((await edit(q, order.id, { items: [{ id: order.items[0].id, qty: 3 }] })).order.total).toBe(360);
    expect(await stock(q, p)).toBe(0);
  }));

test("changing the district changes the delivery charge", () =>
  withTx(async (q) => {
    const p = await makeProduct(q);
    const { order } = await place(q, input([item(p)]));
    expect((await edit(q, order.id, { district: "সিলেট", upazila: "সিলেট সদর" })).order).toMatchObject({ deliveryCharge: 120, total: 220 });
  }));

test("fixing a name keeps the delivery charge the customer agreed to", () =>
  withTx(async (q) => {
    const p = await makeProduct(q);
    const { order } = await place(q, input([item(p)]));
    await q("update public.store_settings set delivery_inside = 999");
    expect((await edit(q, order.id, { customerName: "করিম", district: "ঢাকা" })).order).toMatchObject({ customerName: "করিম", deliveryCharge: 60 });
  }));

test("a line can be removed but not the last one", () =>
  withTx(async (q) => {
    const [a, b] = [await makeProduct(q), await makeProduct(q)];
    const { order } = await place(q, input([item(a), item(b)]));
    const ids = order.items.map((i: Json) => i.id);
    const left = await edit(q, order.id, { items: [{ id: ids[0], qty: 0 }] });
    expect(left.order.items).toHaveLength(1);
    expect(await edit(q, order.id, { items: [{ id: ids[1], qty: 0 }] })).toMatchObject({ ok: false, reason: "empty" });
    expect(await stock(q, a) + await stock(q, b)).toBe(19);
  }));

test("a shipped order cannot be edited", () =>
  withTx(async (q) => {
    const p = await makeProduct(q);
    const { order } = await place(q, input([item(p)]));
    await setStatus(q, order.id, "pending", "confirmed");
    await setStatus(q, order.id, "confirmed", "shipped");
    expect(await edit(q, order.id, { customerName: "x" })).toMatchObject({ ok: false, reason: "stale", status: "shipped" });
  }));

test("tracking needs the matching mobile", () =>
  withTx(async (q) => {
    const p = await makeProduct(q);
    const { order } = await place(q, input([item(p)]));
    expect((await call(q, "track_order", order.orderNumber, order.phone, "t")).order.id).toBe(order.id);
    expect(await call(q, "track_order", order.orderNumber, "01799999999", "t")).toEqual({ ok: true, order: null });
  }));

test("tracking is limited per visitor", () =>
  withTx(async (q) => {
    for (let i = 0; i < 20; i++) await call(q, "track_order", "NDK-000000", "01799999999", "t2");
    expect(await call(q, "track_order", "NDK-000000", "01799999999", "t2")).toEqual({ ok: false, reason: "rate_limited" });
  }));

test("claiming attaches matching guest orders only", () =>
  withTx(async (q) => {
    const p = await makeProduct(q);
    const [a, b] = [await makeUser(q), await makeUser(q)];
    const guest = (await place(q, input([item(p)]))).order;
    const owned = (await place(q, input([item(p)]), b)).order;
    const pair = (o: Json, ph = o.phone) => ({ orderNumber: o.orderNumber, phone: ph });
    expect(await call(q, "claim_orders", a, JSON.stringify([pair(guest, "01799999999"), pair(owned)]))).toBe(0);
    expect(await call(q, "claim_orders", a, JSON.stringify([pair(guest)]))).toBe(1);
    const rows = await q("select id, user_id from public.orders where id = any($1)", [[guest.id, owned.id]]);
    expect(rows).toEqual(expect.arrayContaining([{ id: guest.id, user_id: a }, { id: owned.id, user_id: b }]));
  }));

test("two buyers racing for the last one: one order", async () => {
  const [a, b] = [await connect(), await connect()];
  const qa: Query = async (s, p) => (await a.query(s, p)).rows;
  const qb: Query = async (s, p) => (await b.query(s, p)).rows;
  const p = await makeProduct(qa, { stock: 1 });
  const [x, y] = [input([item(p)]), input([item(p)])];
  try {
    const results = await Promise.all([place(qa, x, null, p), place(qb, y, null, p)]);
    expect(results.filter((r) => r.ok)).toHaveLength(1);
    expect(await stock(qa, p)).toBe(0);
  } finally {
    await qa("delete from public.orders where id in (select order_id from public.order_items where product_id = $1)", [p]);
    await qa("delete from public.products where id = $1", [p]);
    await qa("delete from public.stock_moves where product_id = $1", [p]);
    await qa("delete from public.categories where id = 't-cat'");
    await qa("delete from public.rate_limits where key = any($1)", [[`order-ip:${p}`, `order-phone:${x.phone}`, `order-phone:${y.phone}`]]);
    await a.end();
    await b.end();
  }
});
