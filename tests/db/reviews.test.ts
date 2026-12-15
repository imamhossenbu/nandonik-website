import { randomUUID } from "node:crypto";
import { expect, test } from "vitest";
import { makeOrder, makeProduct, makeUser, refused, withTx, type Query } from "./helpers";

type Json = Record<string, unknown>;
const buy = async (q: Query, user: string | null, product: string, status = "delivered") => {
  const order = await makeOrder(q, user);
  await q("insert into public.order_items (order_id, product_id, name, image, price, qty) values ($1, $2, 'টেস্ট পণ্য', '/x.jpg', 100, 1)", [order, product]);
  await q("update public.orders set status = $2 where id = $1", [order, status]);
  return order;
};
const add = async (q: Query, user: string | null, order: string, product: string, rating = 5, body = "খুব ভালো পণ্য পেয়েছি") =>
  (await q<{ r: Json }>("select public.add_review($1, $2, $3, $4, $5) r", [user, order, product, rating, body]))[0].r;
const rows = (q: Query, order: string) => q<Json>("select status, rating, name, district, product_name from public.reviews where order_id = $1", [order]);

test("a buyer reviews a delivered product once, and it waits for approval", () =>
  withTx(async (q) => {
    const [a, p] = [await makeUser(q), await makeProduct(q)];
    const o = await buy(q, a, p);
    expect(await add(q, a, o, p, 4)).toEqual({ ok: true });
    expect(await rows(q, o)).toEqual([{ status: "pending", rating: 4, name: "রহিম", district: "ঢাকা", product_name: "টেস্ট পণ্য" }]);
    await q("update public.reviews set status = 'approved' where order_id = $1", [o]);
    expect(await add(q, a, o, p, 2)).toEqual({ ok: true });
    expect(await rows(q, o)).toMatchObject([{ status: "pending", rating: 2 }]);
  }));

test("only what was delivered, and only to this buyer", () =>
  withTx(async (q) => {
    const [a, b, p, other] = [await makeUser(q), await makeUser(q), await makeProduct(q), await makeProduct(q)];
    expect(await add(q, a, await buy(q, a, p, "shipped"), p)).toEqual({ ok: false, reason: "order" });
    const o = await buy(q, a, p);
    expect(await add(q, b, o, p)).toEqual({ ok: false, reason: "order" });
    expect(await add(q, null, o, p)).toEqual({ ok: false, reason: "order" });
    expect(await add(q, a, o, other)).toEqual({ ok: false, reason: "order" });
    expect(await add(q, a, randomUUID(), p)).toEqual({ ok: false, reason: "order" });
  }));

test("a guest order can be reviewed by whoever holds its id", () =>
  withTx(async (q) => {
    const p = await makeProduct(q);
    expect(await add(q, null, await buy(q, null, p), p)).toEqual({ ok: true });
  }));

test("the rating stays within one to five", () =>
  withTx(async (q) => {
    const [a, p] = [await makeUser(q), await makeProduct(q)];
    const o = await buy(q, a, p);
    await refused(q, "select public.add_review($1, $2, $3, 6, 'খুব ভালো পণ্য')", [a, o, p]);
  }));

test("browsers cannot touch reviews, subscribers or the page's content", () =>
  withTx(async (q, as) => {
    const a = await makeUser(q);
    for (const role of ["anon", "authenticated"] as const) {
      await as(role, a);
      for (const t of ["reviews", "subscribers", "site_content"]) await refused(q, `select * from public.${t}`);
      await refused(q, "insert into public.subscribers (email) values ('a@b.co')");
      await refused(q, "select public.add_review($1, $1, 'x', 5, 'খুব ভালো পণ্য')", [a]);
    }
  }));

