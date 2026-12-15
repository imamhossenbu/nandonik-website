import { expect, test } from "vitest";
import { makeOrder, makeProduct, makeUser, refused, withTx } from "./helpers";

test("guests see visible products only", () =>
  withTx(async (q, as) => {
    const shown = await makeProduct(q);
    const hidden = await makeProduct(q, { visible: false });
    await as("anon");
    expect(await q("select id from public.products where id = any($1)", [[shown, hidden]])).toEqual([{ id: shown }]);
  }));

test("guests cannot read private tables", () =>
  withTx(async (q, as) => {
    const user = await makeUser(q);
    await makeOrder(q, user);
    await q("insert into public.contact_messages (name, phone, message) values ('ক', '01712345678', 'হ্যালো')");
    await as("anon");
    for (const t of ["orders", "order_items", "order_private", "profiles", "addresses", "private_settings", "contact_messages", "user_roles", "rate_limits"]) {
      await q("savepoint t");
      const rows = await q(`select * from public.${t}`).catch(() => []);
      await q("rollback to savepoint t");
      expect(rows, t).toEqual([]);
    }
  }));

test("customers see their own orders and nobody else's", () =>
  withTx(async (q, as) => {
    const [a, b] = [await makeUser(q), await makeUser(q)];
    const mine = await makeOrder(q, a);
    await makeOrder(q, b);
    await makeOrder(q, null);
    await as("authenticated", a);
    expect(await q("select id from public.orders")).toEqual([{ id: mine }]);
  }));

test("customers cannot write orders or give themselves a role", () =>
  withTx(async (q, as) => {
    const a = await makeUser(q);
    const order = await makeOrder(q, a);
    await as("authenticated", a);
    await refused(q, "insert into public.user_roles (user_id, role) values ($1, 'admin')", [a]);
    await refused(q, "insert into public.order_items (order_id, product_id, name, image, price, qty) values ($1, 'x', 'x', 'x', 1, 1)", [order]);
    await refused(q, "update public.orders set total = 1 where id = $1", [order]);
  }));

test("customers cannot change another customer's address", () =>
  withTx(async (q, as) => {
    const [a, b] = [await makeUser(q), await makeUser(q)];
    await q("insert into public.addresses (user_id, label, name, phone, district, upazila, address) values ($1, 'বাসা', 'করিম', '01712345678', 'ঢাকা', 'সাভার', 'বাড়ি ১, রোড ২')", [b]);
    await as("authenticated", a);
    expect(await q("update public.addresses set name = 'x' returning id")).toEqual([]);
    await refused(q, "insert into public.addresses (user_id, label, name, phone, district, upazila, address) values ($1, 'ক', 'ক', '01712345678', 'ঢাকা', 'সাভার', 'বাড়ি ১, রোড ২')", [b]);
  }));

test("an admin can edit products, a customer cannot", () =>
  withTx(async (q, as) => {
    const [admin, customer] = [await makeUser(q), await makeUser(q)];
    await q("insert into public.user_roles (user_id, role) values ($1, 'admin')", [admin]);
    const p = await makeProduct(q);
    await as("authenticated", customer);
    expect(await q("update public.products set name = 'x' where id = $1 returning id", [p])).toEqual([]);
    await as("authenticated", admin);
    expect(await q("update public.products set name = 'x' where id = $1 returning id", [p])).toEqual([{ id: p }]);
  }));

test("a new account gets a profile", () =>
  withTx(async (q) => {
    const a = await makeUser(q);
    expect(await q("select id from public.profiles where id = $1", [a])).toEqual([{ id: a }]);
  }));

test("every public table has row level security", () =>
  withTx(async (q) => {
    const rows = await q<{ relname: string; relrowsecurity: boolean }>("select relname, relrowsecurity from pg_class where relnamespace = 'public'::regnamespace and relkind = 'r'");
    expect(rows.length).toBeGreaterThan(10);
    expect(rows.filter((r) => !r.relrowsecurity)).toEqual([]);
  }));

test("privileged functions are closed to browsers", () =>
  withTx(async (q) => {
    const open = await q(`select p.proname from pg_proc p where p.pronamespace = 'public'::regnamespace and p.prosecdef
      and (has_function_privilege('anon', p.oid, 'execute') or has_function_privilege('authenticated', p.oid, 'execute')) and p.proname <> 'is_admin'`);
    expect(open).toEqual([]);
  }));
