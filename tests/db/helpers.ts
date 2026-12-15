import { randomUUID } from "node:crypto";
import { Client } from "pg";
import { dbConfig } from "../../scripts/db-config";

export type Query = <T = Record<string, unknown>>(sql: string, params?: unknown[]) => Promise<T[]>;
export type Role = "anon" | "authenticated" | "service_role" | "postgres";
export type As = (role: Role, userId?: string) => Promise<void>;

export async function connect(): Promise<Client> {
  const c = new Client(dbConfig());
  await c.connect();
  return c;
}

/** Runs `fn` in a transaction that always rolls back. `as` switches to the role a browser request would have. */
export async function withTx(fn: (q: Query, as: As) => Promise<void>): Promise<void> {
  const c = await connect();
  const q: Query = async (sql, params) => (await c.query(sql, params)).rows;
  const as: As = async (role, userId) => {
    await c.query("reset role");
    await c.query("select set_config('request.jwt.claims', $1, true)", [JSON.stringify(userId ? { sub: userId, role } : { role })]);
    if (role !== "postgres") await c.query(`set local role ${role}`);
  };
  try {
    await c.query("begin");
    await fn(q, as);
  } finally {
    await c.query("rollback").catch(() => {});
    await c.end();
  }
}

/** Expects the query to be refused, and keeps the transaction usable afterwards. */
export async function refused(q: Query, sql: string, params?: unknown[]): Promise<string> {
  await q("savepoint s");
  try {
    await q(sql, params);
  } catch (e) {
    await q("rollback to savepoint s");
    return (e as Error).message;
  }
  throw new Error(`expected the database to refuse: ${sql}`);
}

export async function makeUser(q: Query): Promise<string> {
  const id = randomUUID();
  await q("insert into auth.users (id, email, aud, role) values ($1, $2, 'authenticated', 'authenticated')", [id, `${id}@test.invalid`]);
  return id;
}

export async function makeProduct(q: Query, o: { price?: number; stock?: number; visible?: boolean } = {}): Promise<string> {
  const id = `t-${randomUUID()}`;
  await q("insert into public.categories (id, name, slug, image) values ('t-cat', 'টেস্ট', 't-cat', '/x.jpg') on conflict do nothing");
  await q(
    "insert into public.products (id, name, slug, category_id, images, base_price, stock, is_visible) values ($1, 'টেস্ট পণ্য', $1, 't-cat', '{/x.jpg}', $2, $3, $4)",
    [id, o.price ?? 100, o.stock ?? 10, o.visible ?? true],
  );
  return id;
}

export async function makeOrder(q: Query, userId: string | null): Promise<string> {
  const [row] = await q<{ id: string }>(
    `insert into public.orders (order_number, user_id, checkout_key, customer_name, phone, district, upazila, address, delivery_zone, delivery_charge, subtotal, total)
     values ('T-' || gen_random_uuid(), $1, gen_random_uuid(), 'রহিম', '01712345678', 'ঢাকা', 'সাভার', 'বাড়ি ১, রোড ২', 'inside_dhaka', 60, 100, 160) returning id`,
    [userId],
  );
  return row.id;
}
