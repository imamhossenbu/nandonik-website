import { randomUUID } from "node:crypto";
import { expect, test } from "vitest";
import { salePrice } from "@/lib/utils/offer";
import { makeProduct, makeUser, refused, withTx, type Query } from "./helpers";

type Json = Record<string, any>; // eslint-disable-line @typescript-eslint/no-explicit-any
const call = async (q: Query, fn: string, ...args: unknown[]): Promise<Json> =>
  (await q<{ r: Json }>(`select public.${fn}(${args.map((_, i) => `$${i + 1}`).join(",")}) as r`, args))[0].r;

let n = 0;
const order = (productId: string, seenPrice: number, qty = 1, variantId: string | null = null) =>
  JSON.stringify({ checkoutKey: randomUUID(), customerName: "রহিম", phone: `0171${String((Date.now() + n++) % 1e7).padStart(7, "0")}`, district: "ঢাকা", upazila: "সাভার", address: "বাড়ি ১, রোড ২", items: [{ productId, variantId, qty, seenPrice }] });
const place = (q: Query, p: string) => call(q, "place_order", p, null, randomUUID());
const moves = (q: Query, id: string) => q<Json>("select reason, delta, stock_after, order_number, note, label, actor from public.stock_moves where product_id = $1 order by id", [id]);
const stock = async (q: Query, id: string) => (await q<{ stock: number }>("select stock from public.products where id = $1", [id]))[0].stock;
const variant = (label: string, o: Json = {}) => ({ id: null, label, colorHex: "#112233", price: 200, compareAtPrice: null, stock: 4, seenStock: 0, image: null, ...o });
const product = (o: Json = {}) => ({
  id: null, name: "নতুন পণ্য", slug: `t-${randomUUID()}`, categoryId: "t-cat", description: "", images: ["/x.jpg"], variantType: null, basePrice: 150, compareAtPrice: null,
  stock: 7, seenStock: 0, lowAt: 5, isFeatured: false, isNew: true, isVisible: true, variants: [], ...o,
});
const version = async (q: Query, id: string) => (await q<Json>("select updated_at::text v from public.products where id = $1", [id]))[0]?.v;
/** Saves a form that was opened just now, unless it brings its own version. */
const save = async (q: Query, p: Json, actor: string | null = null) => call(q, "save_product", JSON.stringify({ version: p.id ? await version(q, p.id as string) : null, ...p }), actor);

test("a product and its variants are saved together, or not at all", () =>
  withTx(async (q) => {
    await makeProduct(q);
    const bad = product({ variantType: "color", variants: [variant("লাল"), variant("লাল")] });
    expect(await save(q, bad)).toMatchObject({ ok: false, reason: "label" });
    expect(await q("select 1 from public.products where slug = $1", [bad.slug])).toHaveLength(0);

    const good = product({ variantType: "color", variants: [variant("লাল", { price: 250 }), variant("নীল")] });
    const r = await save(q, good);
    expect(r.ok).toBe(true);
    expect((await q<Json>("select base_price, stock from public.products where id = $1", [r.id]))[0]).toEqual({ base_price: 200, stock: 0 });
    const vs = await q<Json>("select id, label, position from public.product_variants where product_id = $1 order by position", [r.id]);
    expect(vs.map((v) => v.label)).toEqual(["লাল", "নীল"]);

    // Names swapped, one added, order kept as sent.
    const again = { ...good, id: r.id, variants: [variant("নীল", { id: vs[0].id, stock: 4, seenStock: 4 }), variant("লাল", { id: vs[1].id, stock: 4, seenStock: 4 }), variant("সবুজ")] };
    expect((await save(q, again)).ok).toBe(true);
    expect((await q<Json>("select id, label from public.product_variants where product_id = $1 order by position", [r.id])).map((v) => v.label)).toEqual(["নীল", "লাল", "সবুজ"]);
    expect((await save(q, { ...again, variants: again.variants.slice(0, 1) })).ok).toBe(true);
    expect(await q("select 1 from public.product_variants where product_id = $1", [r.id])).toHaveLength(1);
  }));

test("a product with colours and sizes keeps both parts, and its orders show the pair", () =>
  withTx(async (q, as) => {
    await makeProduct(q);
    const both = (color: string, size: string) => variant(`${color} / ${size}`, { color, size });
    const r = await save(q, product({ variantType: "both", variants: [both("কালো", "S"), both("কালো", "M"), both("সাদা", "S")] }));
    expect(r.ok).toBe(true);
    const vs = await q<Json>("select id, label, color, size from public.product_variants where product_id = $1 order by position", [r.id]);
    expect(vs[1]).toMatchObject({ label: "কালো / M", color: "কালো", size: "M" });
    expect((await place(q, order(r.id, 200, 3, vs[1].id))).ok).toBe(true);
    expect((await q<Json>("select stock from public.product_variants where product_id = $1 order by position", [r.id])).map((v) => v.stock)).toEqual([4, 1, 4]);
    expect((await q<Json>("select variant_label from public.order_items where variant_id = $1", [vs[1].id]))[0].variant_label).toBe("কালো / M");
    await as("authenticated", await (async () => { await as("postgres"); return makeUser(q); })());
    expect(await refused(q, "select * from public.option_sets")).toMatch(/permission denied/);
  }));

test("a link name in use is reported", () =>
  withTx(async (q) => {
    const other = await makeProduct(q);
    expect(await save(q, product({ slug: other }))).toMatchObject({ ok: false, reason: "slug" });
  }));

test("a variant of another product cannot be taken over", () =>
  withTx(async (q) => {
    await makeProduct(q);
    const a = await save(q, product({ variantType: "size", variants: [variant("S")] }));
    const [v] = await q<Json>("select id from public.product_variants where product_id = $1", [a.id]);
    expect(await save(q, product({ variantType: "size", variants: [variant("M", { id: v.id })] }))).toMatchObject({ ok: false, reason: "stale" });
  }));

test("saving an old form does not bring back stock that was sold meanwhile", () =>
  withTx(async (q) => {
    const id = await makeProduct(q, { stock: 10 });
    expect((await place(q, order(id, 100, 3))).ok).toBe(true);
    const form = product({ id, slug: id, basePrice: 100, stock: 10, seenStock: 10 });
    await save(q, form);
    expect(await stock(q, id)).toBe(7);
    await save(q, { ...form, stock: 15 }); // five more arrived
    expect(await stock(q, id)).toBe(12);
  }));

test("saving the same form twice changes the stock once", () =>
  withTx(async (q) => {
    const id = await makeProduct(q, { stock: 10 });
    const form = product({ id, slug: id, stock: 15, seenStock: 10, version: await version(q, id) });
    expect((await save(q, form)).ok).toBe(true);
    expect(await save(q, form)).toEqual({ ok: false, reason: "stale" });
    expect(await stock(q, id)).toBe(15);
  }));

test("a sale does not make an open product form out of date", () =>
  withTx(async (q) => {
    const id = await makeProduct(q, { stock: 10 });
    const form = product({ id, slug: id, stock: 10, seenStock: 10, version: await version(q, id) });
    await place(q, order(id, 100, 3));
    expect((await save(q, form)).ok).toBe(true);
    expect(await stock(q, id)).toBe(7);
  }));

test("a new product sent twice is made once", () =>
  withTx(async (q) => {
    await makeProduct(q);
    const newId = randomUUID();
    expect(await save(q, product({ newId }))).toEqual({ ok: true, id: newId });
    expect(await save(q, product({ newId }))).toEqual({ ok: false, reason: "saved" });
    expect(await q("select 1 from public.products where id = $1", [newId])).toHaveLength(1);
  }));

test("the same stock change sent twice counts once", () =>
  withTx(async (q) => {
    const id = await makeProduct(q, { stock: 10 });
    const add = (key: string) => call(q, "adjust_stock", id, null, "add", 5, null, "restock", "", null, key);
    const key = randomUUID();
    expect(await add(key)).toEqual({ ok: true, stock: 15 });
    expect(await add(key)).toEqual({ ok: true, stock: 15 });
    expect(await add(randomUUID())).toEqual({ ok: true, stock: 20 });
  }));

test("every change of stock leaves one line in the history", () =>
  withTx(async (q) => {
    const me = await makeUser(q);
    const id = await makeProduct(q, { stock: 10 });
    const { order: o } = await place(q, order(id, 100, 3));
    const [line] = await q<{ id: string }>("select id from public.order_items where order_id = $1", [o.id]);
    await call(q, "edit_order", o.id, JSON.stringify({ items: [{ id: line.id, qty: 2 }] }), me);
    await call(q, "set_order_status", o.id, "pending", "cancelled", me, "নিতে চান না");
    expect(await call(q, "adjust_stock", id, null, "add", 5, null, "restock", "নতুন চালান", me)).toEqual({ ok: true, stock: 15 });
    expect(await call(q, "adjust_stock", id, null, "remove", 2, null, "damage", "", me)).toEqual({ ok: true, stock: 13 });
    expect(await call(q, "adjust_stock", id, null, "set", 12, 13, "correct", "", me)).toEqual({ ok: true, stock: 12 });
    const m = (await moves(q, id)).map((x) => [x.reason, x.delta, x.stock_after, x.order_number, x.actor]);
    expect(m).toEqual([
      ["new", 10, 10, null, null],
      ["order", -3, 7, o.orderNumber, null],
      ["edit", 1, 8, o.orderNumber, me],
      ["cancel", 2, 10, o.orderNumber, me],
      ["restock", 5, 15, null, me],
      ["damage", -2, 13, null, me],
      ["correct", -1, 12, null, me],
    ]);
    expect((await moves(q, id))[4].note).toBe("নতুন চালান");
  }));

test("stock cannot go below zero, and a count made on old figures is refused", () =>
  withTx(async (q) => {
    const id = await makeProduct(q, { stock: 2 });
    expect(await call(q, "adjust_stock", id, null, "remove", 3, null, "damage", "", null)).toEqual({ ok: false, reason: "stock", stock: 2 });
    expect(await call(q, "adjust_stock", id, null, "set", 9, 5, "correct", "", null)).toEqual({ ok: false, reason: "stale", stock: 2 });
    expect(await call(q, "adjust_stock", "nope", null, "add", 1, null, "restock", "", null)).toMatchObject({ ok: false, reason: "not_found" });
    expect(await stock(q, id)).toBe(2);
  }));

const H = 3600_000;
const iso = (ms: number) => new Date(Date.now() + ms).toISOString();
const offer = (products: string[], o: Json = {}) => JSON.stringify({ products, kind: "percent", value: 25, starts: iso(-H), ends: iso(H), countdown: true, ...o });

test("an order uses the offer price only while the offer runs", () =>
  withTx(async (q) => {
    const id = await makeProduct(q, { price: 99 });
    const set = async (o: Json) => expect((await call(q, "set_offer", offer([id], o))).ok).toBe(true);
    await set({});
    expect(await place(q, order(id, 99))).toMatchObject({ ok: false, reason: "changed", lines: [{ price: 74 }] });
    expect((await place(q, order(id, 74, 2))).order).toMatchObject({ subtotal: 148 });
    await set({ starts: iso(H), ends: iso(2 * H) });
    expect((await place(q, order(id, 99))).ok).toBe(true);
    await set({ starts: iso(-2 * H), ends: iso(-H) });
    expect(await place(q, order(id, 74))).toMatchObject({ ok: false, reason: "changed", lines: [{ price: 99 }] });
    await set({ kind: "amount", value: 30 });
    expect((await place(q, order(id, 69))).ok).toBe(true);
    expect((await call(q, "set_offer", JSON.stringify({ products: [id], kind: null }))).ok).toBe(true);
    expect((await place(q, order(id, 99))).ok).toBe(true);
  }));

test("an offer applies to every variant", () =>
  withTx(async (q) => {
    await makeProduct(q);
    const r = await save(q, product({ variantType: "size", variants: [variant("S", { price: 100 }), variant("L", { price: 300 })] }));
    await call(q, "set_offer", offer([r.id], { value: 10 }));
    const vs = await q<Json>("select id from public.product_variants where product_id = $1 order by position", [r.id]);
    expect((await place(q, order(r.id, 90, 1, vs[0].id))).ok).toBe(true);
    expect((await place(q, order(r.id, 270, 1, vs[1].id))).ok).toBe(true);
    expect((await moves(q, r.id)).map((m) => [m.reason, m.label])).toEqual([["new", "S"], ["new", "L"], ["order", "S"], ["order", "L"]]);
    expect(await call(q, "set_offer", offer([r.id], { kind: "amount", value: 100 }))).toMatchObject({ ok: false, reason: "amount", name: "নতুন পণ্য" });
  }));

test("the site works out the same price as the database", () =>
  withTx(async (q) => {
    const now = Date.now();
    for (const kind of ["percent", "amount"] as const)
      for (const value of [1, 7, 15, 33, 50, 90])
        for (const price of [1, 5, 10, 49, 50, 99, 150, 333, 12345]) {
          const [row] = await q<{ p: number }>("select public.sale_price($1, $2, $3, $4, $5, now()) p", [price, kind, value, iso(-H), iso(H)]);
          expect([kind, value, price, salePrice(price, { offer_kind: kind, offer_value: value, offer_starts: iso(-H), offer_ends: iso(H) }, now)]).toEqual([kind, value, price, row.p]);
        }
  }));

test("a product that was ordered is hidden, any other is deleted", () =>
  withTx(async (q) => {
    const sold = await makeProduct(q);
    const unsold = await makeProduct(q);
    await place(q, order(sold, 100));
    expect(await call(q, "remove_product", sold)).toMatchObject({ ok: true, hidden: true });
    expect(await q("select is_visible from public.products where id = $1", [sold])).toEqual([{ is_visible: false }]);
    expect(await call(q, "remove_product", unsold)).toMatchObject({ ok: true, hidden: false });
    expect(await q("select 1 from public.products where id = $1", [unsold])).toHaveLength(0);
  }));

test("low stock follows each product's own limit", () =>
  withTx(async (q) => {
    const a = await makeProduct(q, { stock: 8 });
    const b = await makeProduct(q, { stock: 4 });
    await q("update public.products set low_at = 10 where id = $1", [a]);
    await q("update public.products set low_at = 2 where id = $1", [b]);
    const ids = (await q<{ id: string }>("select product_id id from public.low_stock()")).map((r) => r.id);
    expect(ids).toContain(a);
    expect(ids).not.toContain(b);
    const inv = (await call(q, "inventory")) as unknown as Json[];
    expect(inv.find((r) => r.productId === a)).toMatchObject({ variantId: null, stock: 8, lowAt: 10, price: 100, sold: 0 });
  }));

test("browsers cannot change stock, offers or products, or read the history", () =>
  withTx(async (q, as) => {
    const id = await makeProduct(q);
    for (const role of ["anon", "authenticated"] as const) {
      await as(role, role === "authenticated" ? randomUUID() : undefined);
      for (const sql of [
        `select public.adjust_stock('${id}', null, 'add', 5, null, 'restock', '', null)`, `select public.set_offer('{}')`, `select public.save_product('{}', null)`,
        `select public.remove_product('${id}')`, "select public.inventory()", "select * from public.stock_moves", "insert into public.stock_moves (product_id) values ('x')",
        `select public.stock_note('order', '', null, null)`,
      ]) expect(await refused(q, sql)).toMatch(/permission denied/);
      await as("postgres");
    }
  }));
