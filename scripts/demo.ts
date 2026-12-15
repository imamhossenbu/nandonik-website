import { randomBytes, randomInt, randomUUID } from "node:crypto";
import { createClient } from "@supabase/supabase-js";
import { Client } from "pg";
import { dbConfig } from "./db-config";

/**
 * Demo orders, messages, offers, reviews waiting for approval, newsletter emails and an admin login, to look around with: `npm run demo -- add`.
 * `npm run demo -- clean` removes all of it and returns the stock. Never use on a shop that is open.
 */
const MARK = "ডেমো অর্ডার";
const EMAIL = "demo-admin@example.com";
const HOUR = 3600_000;

const NAMES = ["রহিম উদ্দিন", "সালমা আক্তার", "তানভীর হাসান", "নুসরাত জাহান", "করিম মিয়া", "ফারজানা ইসলাম", "সাকিব আহমেদ", "মিতু রানী", "আরিফ হোসেন", "জান্নাতুল ফেরদৌস"];
const PLACES = [["ঢাকা", "ধানমন্ডি", "বাড়ি 12, রোড 5"], ["চট্টগ্রাম", "পটিয়া", "স্টেশন রোড, 2য় তলা"], ["খুলনা", "দাকোপ", "বাজারের পাশে"], ["সিলেট", "বিয়ানীবাজার", "কলেজ রোড"], ["ঢাকা", "সাভার", "ব্যাংক কলোনি, বাড়ি 7"]];
const MESSAGES = [["সালমা আক্তার", "সুন্দরবনের মধু কি 1 কেজির বোতলে পাওয়া যাবে?"], ["আরিফ হোসেন", "আমার অর্ডার কবে পাব জানাবেন।"], ["মিতু রানী", "5টি ছাতা একসাথে নিলে কি কিছু কম রাখা যাবে?"]];
const REVIEWS: [number, string][] = [[5, "[ডেমো] প্যাকেট খুব যত্ন করে করা ছিল, জিনিসও ছবির মতোই।"], [4, "[ডেমো] পণ্য ভালো, তবে আসতে এক দিন দেরি হয়েছে।"], [2, "[ডেমো] রংটা ছবির চেয়ে একটু হালকা লেগেছে।"]];
const STEPS = ["pending", "confirmed", "shipped", "delivered"];

const auth = () => createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.SUPABASE_SECRET_KEY!, { auth: { persistSession: false } }).auth.admin;

async function clean(db: Client) {
  await db.query("begin");
  const orders = (await db.query<{ id: string; order_number: string; status: string }>("select id, order_number, status::text from public.orders where note = $1", [MARK])).rows;
  for (const o of orders.filter((x) => x.status !== "cancelled"))
    await db.query("select public.move_stock(product_id, variant_id, qty) from (select * from public.order_items where order_id = $1) i", [o.id]);
  // The lines written just now by returning the stock, and those of the demo orders.
  await db.query("delete from public.stock_moves where order_number = any($1) or at = now()", [orders.map((o) => o.order_number)]);
  await db.query("delete from public.orders where note = $1", [MARK]);
  await db.query("delete from public.contact_messages where message like '[ডেমো]%'");
  await db.query("delete from public.subscribers where email like 'demo-%@example.com'");
  await db.query("update public.products set offer_kind = null, offer_value = null, offer_starts = null, offer_ends = null where offer_kind is not null and id in (select id from private.demo_offers)").catch(() => db.query("rollback").then(() => { throw new Error("run `add` first"); }));
  await db.query("drop table private.demo_offers");
  await db.query("commit");
  const { data } = await auth().listUsers({ perPage: 1000 });
  const user = data.users.find((u) => u.email === EMAIL);
  if (user) await auth().deleteUser(user.id);
  console.log(`removed ${orders.length} demo orders, the messages, offers and the demo admin`);
}

/** Reviews to approve, newsletter emails, and one delivered order in the demo admin's own account to write a review for. */
async function extras(db: Client) {
  const orders = (await db.query<{ id: string }>("select id from public.orders where note = $1 and status = 'delivered' and user_id is null order by created_at desc limit 4", [MARK])).rows;
  for (const [i, [rating, body]] of REVIEWS.entries())
    if (orders[i]) await db.query("select public.add_review(null, $1, (select product_id from public.order_items where order_id = $1 limit 1), $2, $3)", [orders[i].id, rating, body]);
  if (orders[3]) await db.query("update public.orders set user_id = (select id from auth.users where email = $2) where id = $1", [orders[3].id, EMAIL]);
  for (const [i, name] of ["demo-rahim", "demo-salma", "demo-arif"].entries())
    await db.query("insert into public.subscribers (email, created_at) values ($1, $2) on conflict do nothing", [`${name}@example.com`, new Date(Date.now() - (i + 1) * 20 * HOUR)]);
}

async function add(db: Client) {
  if ((await db.query("select to_regclass('private.demo_offers') t")).rows[0].t) throw new Error("demo data is already there; run `clean` first");
  await db.query("begin");
  await db.query("create table private.demo_offers (id text)");
  type Item = { id: string; slug: string; variant: string | null; price: number; stock: number };
  let made = 0;
  for (let i = 0; i < 45; i++) {
    const items = (await db.query<Item>("select p.id, p.slug, v.id variant, coalesce(v.price, p.base_price) price, coalesce(v.stock, p.stock) stock from public.products p left join public.product_variants v on v.product_id = p.id where p.is_visible and coalesce(v.stock, p.stock) >= 6")).rows;
    if (items.length === 0) break;
    const chosen = Array.from({ length: randomInt(1, 3) }, () => items[randomInt(items.length)]).filter((x, n, all) => all.findIndex((y) => y.id === x.id && y.variant === x.variant) === n);
    const [district, upazila, address] = PLACES[i % PLACES.length];
    const age = i < 5 ? i * 0.7 * HOUR : i * 15 * HOUR + randomInt(0, 8) * HOUR;
    const at = new Date(Date.now() - age - 5 * 60_000);
    const { r } = (await db.query("select public.place_order($1, null, $2) r", [JSON.stringify({
      checkoutKey: randomUUID(), customerName: NAMES[i % NAMES.length], phone: `017000001${String(i % 30).padStart(2, "0")}`, district, upazila, address, note: MARK,
      items: chosen.map((x) => ({ productId: x.id, variantId: x.variant, qty: randomInt(1, 3), seenPrice: x.price })),
    }), randomUUID()])).rows[0];
    if (!r.ok) throw new Error(`order: ${r.reason}`);
    const id = r.order.id as string;
    const end = i < 5 ? 0 : i < 9 ? 1 : i < 13 ? 2 : 3;
    const cancelled = i >= 9 && i % 8 === 1;
    for (let s = 0; s < (cancelled ? 1 : end); s++) await db.query("select public.set_order_status($1, $2, $3, null, null)", [id, STEPS[s], STEPS[s + 1]]);
    if (cancelled) await db.query("select public.set_order_status($1, 'confirmed', 'cancelled', null, 'ক্রেতা ফোন ধরেননি')", [id]);
    await db.query("update public.orders set created_at = $2 where id = $1", [id, at]);
    await db.query("update public.order_status_history h set at = least(now(), $2::timestamptz + (x.n - 1) * interval '9 hours') from (select id, row_number() over (order by id) n from public.order_status_history where order_id = $1) x where h.id = x.id", [id, at]);
    await db.query("update public.stock_moves set at = $2 where order_number = $1", [r.order.orderNumber, at]);
    made++;
  }
  for (const [i, [name, text]] of MESSAGES.entries())
    await db.query("insert into public.contact_messages (name, phone, message, is_read, created_at) values ($1, $2, $3, $4, $5)", [name, `0170000010${i}`, `[ডেমো] ${text}`, i === 2, new Date(Date.now() - (i + 1) * 5 * HOUR)]);
  const free = (await db.query<{ id: string }>("select p.id from public.products p where p.offer_kind is null and p.is_visible and p.stock + coalesce((select sum(stock) from public.product_variants v where v.product_id = p.id), 0) > 5 order by p.created_at desc limit 3")).rows.map((x) => x.id);
  const offers = [["percent", 20, -2, 70], ["amount", 50, -5, 30], ["percent", 15, 48, 120]] as const;
  for (const [i, id] of free.entries()) {
    const [kind, value, from, to] = offers[i];
    await db.query("insert into private.demo_offers values ($1)", [id]);
    await db.query("select public.set_offer($1)", [JSON.stringify({ products: [id], kind, value, starts: new Date(Date.now() + from * HOUR), ends: new Date(Date.now() + to * HOUR), countdown: true })]);
  }
  await db.query("delete from public.rate_limits where key like 'order-%'");
  await db.query("commit");

  const password = randomBytes(9).toString("base64url");
  const { data, error } = await auth().createUser({ email: EMAIL, password, email_confirm: true, user_metadata: { name: "ডেমো অ্যাডমিন" } });
  if (error) throw error;
  await db.query("insert into public.user_roles (user_id, role) values ($1, 'admin')", [data.user.id]);
  await extras(db);
  console.log(`${made} orders, ${MESSAGES.length} messages, ${free.length} offers\nadmin login: ${EMAIL} / ${password}`);
}

async function main() {
  const run = { add, clean, extras }[process.argv[2]];
  if (!run) throw new Error("use: npm run demo -- add | clean | extras");
  const db = new Client(dbConfig());
  await db.connect();
  try {
    await run(db);
  } finally {
    await db.query("rollback").catch(() => {});
    await db.end();
  }
}

main().catch((e) => {
  console.error((e as Error).message);
  process.exit(1);
});
