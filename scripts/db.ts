import { readdir, readFile } from "node:fs/promises";
import path from "node:path";
import { Client } from "pg";
import { STORE } from "../src/config/store";
import { CATEGORIES } from "../src/data/categories";
import { PRODUCTS } from "../src/data/products";
import { dbConfig } from "./db-config";

const DIR = path.join(import.meta.dirname, "../supabase/migrations");

/** Applies migration files that have not run yet, each in its own transaction. */
async function migrate(db: Client) {
  await db.query("create schema if not exists private; create table if not exists private.migrations (name text primary key, at timestamptz not null default now())");
  const done = new Set((await db.query<{ name: string }>("select name from private.migrations")).rows.map((r) => r.name));
  for (const name of (await readdir(DIR)).filter((f) => f.endsWith(".sql")).sort()) {
    if (done.has(name)) continue;
    await db.query("begin");
    try {
      await db.query(await readFile(path.join(DIR, name), "utf8"));
      await db.query("insert into private.migrations (name) values ($1)", [name]);
      await db.query("commit");
      console.log("applied", name);
    } catch (e) {
      await db.query("rollback");
      throw new Error(`${name}: ${(e as Error).message}`);
    }
  }
  console.log("database is up to date");
}

/** Starting catalogue. Rows that already exist are left alone, so it never undoes the owner's edits. */
async function seed(db: Client) {
  await db.query("begin");
  try {
    for (const [i, c] of CATEGORIES.entries()) {
      await db.query("insert into public.categories (id, name, slug, image, position) values ($1,$2,$3,$4,$5) on conflict do nothing", [c.id, c.name, c.slug, c.image, i]);
    }
    for (const p of PRODUCTS) {
      const added = await db.query(
        `insert into public.products (id, name, slug, category_id, description, images, base_price, compare_at_price, variant_type, stock, is_featured, is_new, created_at)
         values ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13) on conflict do nothing`,
        [p.id, p.name, p.slug, p.categoryId, p.description, p.images, p.basePrice, p.compareAtPrice ?? null, p.variantType, p.stock, p.isFeatured, p.isNew, p.createdAt],
      );
      if (!added.rowCount) continue;
      for (const [i, v] of p.variants.entries()) {
        await db.query(
          "insert into public.product_variants (id, product_id, label, color_hex, price, compare_at_price, stock, image, position) values ($1,$2,$3,$4,$5,$6,$7,$8,$9)",
          [v.id, p.id, v.label, v.colorHex ?? null, v.price, v.compareAtPrice ?? null, v.stock, v.image ?? null, i],
        );
      }
    }
    // The shop's phone, email and social links are placeholders in code, so they start empty here.
    await db.query("update public.store_settings set address = $1 where address = ''", [STORE.address]);
    await db.query("commit");
  } catch (e) {
    await db.query("rollback");
    throw e;
  }
  const { rows } = await db.query("select (select count(*)::int from public.categories) categories, (select count(*)::int from public.products) products, (select count(*)::int from public.product_variants) variants");
  console.log(rows[0]);
}

async function main() {
  const command = process.argv[2];
  const run = { migrate, seed }[command];
  if (!run) throw new Error("use: db.ts migrate | seed");
  const db = new Client(dbConfig());
  await db.connect();
  try {
    await run(db);
  } finally {
    await db.end();
  }
}

main().catch((e) => {
  console.error((e as Error).message);
  process.exit(1);
});
