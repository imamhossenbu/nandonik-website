# Stage 1: Backend and Admin Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Take real orders through Supabase and let the owner run the shop from a Bangla admin panel at `/admin`.

**Architecture:** One Next.js app. Server code reads the public catalogue through cached functions and invalidates them with tags when the admin saves. Every write that matters (placing, editing, cancelling orders) is a Postgres function; Server Actions validate with zod, check the session, then call it. Row Level Security is the second lock behind every server check.

**Tech Stack:** Next.js 16.5.1 (Cache Components), React 19, TypeScript, Tailwind 4, `@supabase/supabase-js`, `@supabase/ssr`, `nodemailer`, `server-only`, `recharts` (admin chart only), `pg` and `tsx` (dev only), vitest.

**Spec:** `docs/superpowers/specs/2026-12-15-backend-admin-design.md`

## Global Constraints

- Read the matching guide in `node_modules/next/dist/docs/` before using a Next.js API. Session refresh lives in `src/proxy.ts`. Session reads sit behind `<Suspense>`.
- Env names: `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`, `SUPABASE_SECRET_KEY`, `SUPABASE_DB_PASSWORD`, `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`. Never print or commit values. Modules using a secret import `server-only`.
- Authorise with `supabase.auth.getClaims()`; never `getSession()` on the server.
- Customer and admin text is Bangla with English digits. Money is whole taka (`integer`).
- The storefront look does not change. Cash on delivery only.
- Every `security definer` function sets `search_path = ''`, and has `execute` revoked from `public`, `anon`, `authenticated` unless this plan grants it.
- Actions return `{ ok: true, data } | { ok: false, error: string, fields?: Record<string, string> }` (`ActionResult<T>`, `src/lib/action-result.ts`).
- Work on `phase2-backend`. Do not push to `main`; a push deploys the demo.
- Commits end with `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`.

## Review Focus

1. Cart saved by the old site, with ids such as `p-attar-rose` or a since-hidden product: checkout names the item and lets the customer remove it; no crash. (Task 4)
2. Bangla digits typed in phone, email code, or order number: treated as English digits. (Tasks 3, 4)
3. Registering again with an email whose code was never entered: a new code arrives and the latest password is the one that works. (Task 3)
4. Two admin tabs: confirming an order already cancelled in the other tab is refused with its current status, and stock is not returned twice. (Tasks 2, 6)
5. Phone photos that are large or HEIC: large ones are shrunk before upload; HEIC gets a clear Bangla message. (Task 7)

## File map

- `supabase/migrations/0001_schema.sql`, `0002_functions.sql`, `0003_rls_storage.sql`
- `scripts/db.ts` (`migrate`, `seed`), `scripts/make-admin.ts`
- `src/lib/supabase/{browser,server,admin,public}.ts`, `src/proxy.ts`
- `src/lib/auth/{session,actions}.ts`, `src/lib/email/{send,templates}.ts`
- `src/lib/api/*` (existing readers, new bodies), `src/lib/actions/{orders,account,contact}.ts`
- `src/lib/admin/{orders,products,categories,settings,messages,stats}.ts` (reads) and `src/lib/admin/actions/*` (writes)
- `src/app/(store)/*` (all current pages moved, URLs unchanged), `src/app/admin/*`, `src/components/admin/*`
- `tests/db/*.test.ts` run by `npm run test:db`, separate from `npm test`

---

### Task 1: Schema, access rules and starting data

**Files:** Create the three migrations, `scripts/db.ts`, `tests/db/{helpers,rls.test}.ts`, `vitest.db.config.ts`. Modify `package.json` (`db:migrate`, `db:seed`, `test:db`).

**Produces:**
- Tables as listed in the spec. `products.id` and `product_variants.id` are `text`, so existing ids and saved carts survive; new rows default to `gen_random_uuid()::text`. Order status values: `pending, confirmed, shipped, delivered, cancelled`.
- `store_settings` (public columns) and `private_settings` (`alert_email`), one row each. `order_private` (`order_id`, `admin_note`), so a private note is never in a customer-readable row.
- SQL `public.is_admin() returns boolean`, callable by `authenticated`.
- Buckets `products` and `avatars`: public read, 5 MB, JPG/PNG/WebP. Avatar path is `<user id>/...`.
- `withTx(fn: (q: Query, as: (role: "anon" | "authenticated", userId?: string) => Promise<void>) => Promise<void>)`: runs a test in a transaction that always rolls back.

- [ ] Write failing `rls.test.ts`: anon reads a visible product and not a hidden one; anon reads 0 rows from `orders`, `profiles`, `private_settings`, `contact_messages`; user A reads their own order and not B's; A cannot insert into `orders`, `order_items` or `user_roles`; A cannot update B's address; an admin can update a product and a customer's update affects 0 rows; every table in `public` has `relrowsecurity = true`.
- [ ] Run `npm run test:db`; expect failures on missing tables.
- [ ] Write the migrations. `db.ts migrate` records applied files in `private.migrations` and skips them on rerun.
- [ ] `db.ts seed` loads `src/data/products.ts`, `src/data/categories.ts` and `STORE` with `on conflict do nothing`, so rerunning never overwrites the owner's edits. Placeholder phone and social values are stored as empty strings.
- [ ] Run `npm run db:migrate && npm run db:seed` twice, then `npm run test:db`; expect PASS and product count equal to `PRODUCTS.length`. Commit.

### Task 2: Order functions

**Files:** `0002_functions.sql`, `tests/db/orders.test.ts`.

**Produces (all `service_role` only):**
- `place_order(p jsonb, p_user uuid, p_ip text) returns jsonb`. Input: `checkoutKey, customerName, phone, district, upazila, address, note, items: [{productId, variantId, qty, seenPrice}]`. Returns `{ok:true, order}` or `{ok:false, reason:'changed', lines:[{productId, variantId, price, stock, available}]}` or `{ok:false, reason:'rate_limited'}`.
- `track_order(p_number text, p_phone text, p_ip text) returns jsonb`
- `claim_orders(p_user uuid, p_pairs jsonb) returns integer`
- `set_order_status(p_order uuid, p_from text, p_to text, p_actor uuid, p_reason text) returns jsonb`; `{ok:false, reason:'stale', status}` when the current status is not `p_from`.
- `edit_order(p_order uuid, p_patch jsonb, p_actor uuid) returns jsonb`
- `hit_rate_limit(p_key text, p_max int, p_window interval) returns boolean`

- [ ] Write failing tests: totals come from database prices with delivery 60 in ঢাকা and 120 elsewhere; a wrong `seenPrice` returns `changed` and creates nothing; qty above stock returns `changed`; hidden product returns `available:false`; quantities of 0, -1 and 1.5 raise; the same `checkoutKey` twice returns one order and reduces stock once; the 6th order for a mobile in an hour is `rate_limited`, as is the 11th for an IP; cancel returns stock once and a second cancel is `stale`; delivered → cancelled is refused; editing qty 2 → 1 returns one unit and recomputes the total from the line's saved price; editing a shipped order is refused; removing the last line is refused; `track_order` with a wrong mobile returns null; `claim_orders` skips an order that has an owner.
- [ ] Add a two-connection test on a temporary product with stock 1: exactly one order succeeds. Delete its rows afterwards.
- [ ] Implement. Lock stock rows with `for update` in id order, so two carts cannot deadlock. Retry the random order number on a unique conflict.
- [ ] Run `npm run test:db`; expect PASS. Commit.

### Task 3: Accounts and email codes

**Files:** Create the Supabase clients, `src/proxy.ts`, `src/lib/auth/*`, `src/lib/email/*`, `src/components/account/CodeForm.tsx`, `ForgotPassword.tsx`. Modify `AuthForms.tsx`, `AccountMenu.tsx`, `src/app/account/page.tsx`. Test `tests/lib/auth/actions.test.ts`, `tests/components/account/*`.

**Produces:**
- `getSessionUser(): Promise<{ id: string; email: string } | null>`, `requireUser()`, `requireAdmin()` (calls `notFound()` for non-admins)
- Actions `register`, `verifyRegistration(email, code)`, `resendCode(email)`, `login(email, password)`, `requestReset(email)`, `resetPassword(email, code, password)`, `changePassword(current, next)`, `logout()`
- `sendMail({ to, subject, html, text }): Promise<void>`

**Decision:** codes are created with `auth.admin.generateLink` (`signup`, `recovery`), which returns `email_otp` without sending. We send it ourselves over SMTP. This needs no dashboard template or SMTP setup and avoids Supabase's hourly email cap. Codes are checked with `verifyOtp`.

- [ ] Spike against the real project with a disposable user, then delete it: confirm `email_otp` is 6 digits for both types, which `verifyOtp` type accepts each, and what happens on a second `signup` for an unconfirmed email. If the old password survives, set it with `auth.admin.updateUserById`.
- [ ] Write failing tests: register sends one mail containing the code and no link; registering a confirmed email gives the same response and sends an "already have an account" mail; `requestReset` gives an identical result for known and unknown emails; code `১২৩৪৫৬` is accepted as `123456`; login before verification returns the code step; resend inside 60 seconds is refused; the 6th wrong code in 15 minutes is refused; changing password with a wrong current one fails.
- [ ] Implement, with emails in Bangla. Login field becomes ইমেইল; register gains ইমেইল. Correct the account page copy about same-mobile orders, wishlist and cart.
- [ ] Run `npm test`; expect PASS. Register, log in, reset and log out in a real browser with a real inbox. Commit.

### Task 4: Storefront on real data

**Files:** Move pages into `src/app/(store)/`, with the store header, footer and chat in its layout. Modify `src/lib/api/*`, `src/config/store.ts` users, `CheckoutForm.tsx`, `OrderSuccess.tsx`, `TrackOrder.tsx`, `src/store/{orders,addresses,profile}.ts`, dashboard views, `ContactForm.tsx`, search and shop components that import `PRODUCTS`. Create `src/lib/actions/*`.

**Produces:**
- `getCatalog(): Promise<{ products: Product[]; categories: Category[] }>` with `'use cache'` and tag `catalog`; `getSettings(): Promise<StoreSettings>` with tag `settings`. Existing reader names and return types stay; `productsFor`, `facetsFor` and `getSearchSuggestions` take the catalogue as a first argument.
- `placeOrder(input): Promise<ActionResult<Order>>`, `trackOrder(number, phone)`, `claimDeviceOrders(pairs)`, `sendContactMessage(input)`, `saveProfile`, `saveAddress`, `deleteAddress`, `uploadAvatar`

- [ ] Write failing tests: checkout shows the new price and needs a second confirm after `changed`; an unknown cart item is named with a remove button; the `checkoutKey` is kept across a failed attempt and replaced after success; an alert email failure still returns the order; the contact form shows an error when saving fails; phone `০১৭১২৩৪৫৬৭৮` is accepted.
- [ ] Switch readers, then pages. No file outside `scripts/` and tests may import `@/data/products` or `@/data/categories`; check with grep.
- [ ] Wire checkout, tracking, guest `/orders`, dashboard, addresses, profile, avatar and contact. First login copies device addresses and profile only when the account has none. `/dashboard` sends guests to `/account?next=…`, accepting only same-site paths; `/dashboard/track` stays open.
- [ ] Send the new-order alert after the response with `after()`.
- [ ] Run `npm test`, `npx tsc --noEmit`, `npx eslint src tests`, `npx next build`; expect all clean. Compare home, shop, product and checkout screenshots at 390 and 1440 px with the old build. Commit.

### Task 5: Admin shell and dashboard

**Files:** `src/app/admin/{layout,page}.tsx`, `src/components/admin/{AdminNav,StatCard,SalesChart,DataList,StatusPill,ConfirmDialog}.tsx`, `src/lib/admin/stats.ts`, `scripts/make-admin.ts`; migration `0004_stats.sql`.

**Produces:**
- `getDashboard(range: "today" | "7d" | "30d"): Promise<DashboardStats>` over SQL `admin_stats`
- `<DataList columns rows card />`: a table from `md` up, cards below it
- `npm run make-admin -- <email>`: fails clearly if that account is missing or unverified

- [ ] Write failing tests: an order at 23:30 UTC counts on the next day in Dhaka; cancelled orders are excluded from sales; days with no orders appear as 0; `/admin` is 404 for a guest and for a customer.
- [ ] Load the `dataviz` skill, then build the shell as drawn in the spec: sidebar on desktop, bottom tabs on phones, new-order badge.
- [ ] Run tests; view at 390, 768 and 1440 px. Commit.

### Task 6: Admin orders and messages

**Files:** `src/app/admin/orders/{page,[id]/page,[id]/invoice/page}.tsx`, `src/app/admin/messages/page.tsx`, `src/lib/admin/{orders,messages}.ts`, `actions/{orders,messages}.ts`, `src/components/admin/LiveOrders.tsx`.

**Produces:** `listOrders({ status, q, from, to, page })` with 25 per page and counts per status; `getOrderForAdmin(id)`; actions `changeStatus`, `editOrder`, `saveNote`, `markRead`.

- [ ] Write failing tests: every action refuses a non-admin before touching data; a `stale` result shows the current status in Bangla; cancel needs a reason; search finds by number, name and mobile, and `%` or `,` in the search text is taken literally.
- [ ] Build the list, order page, edit form, printable A4 invoice and messages inbox. New orders arrive through Supabase Realtime under the admin's own session, with a 60-second refresh as fallback.
- [ ] Run tests; place an order in one browser and watch it appear in another. Commit.

### Task 7: Admin products, categories and settings

**Files:** `src/app/admin/{products,categories,settings}/…`, `src/components/admin/{ProductForm,VariantEditor,ImageUploader}.tsx`, `src/lib/admin/{products,categories,settings}.ts` and their actions, `src/lib/validation/product.ts`, SQL `save_product(p jsonb)`.

**Produces:** `productInputSchema`; actions `saveProduct`, `setStock`, `deleteProduct`, `saveCategory`, `deleteCategory`, `saveSettings`. Saves call `updateTag("catalog")` or `updateTag("settings")`.

- [ ] Write failing tests: old price must be above price; a duplicate link name gives a field error; two variants cannot share a label; product and variants save together or not at all; deleting an ordered product hides it; deleting a category with products is refused; an HEIC file gives the Bangla message; a 12 MB JPG is shrunk below 5 MB before upload; a changed delivery charge is used by the next `place_order`.
- [ ] Build the screens. Drag to reorder pictures, with move buttons for keyboard and touch.
- [ ] Run tests; add a product with two colours and pictures at 390 px and see it in the shop on the next load. Commit.

### Task 8: Full check and launch notes

**Files:** Modify `README.md`; create `docs/launch.md`, `.env.example` (names only).

- [ ] Walk every line of the spec's "Done when" in a real browser, phone and desktop, and record the result.
- [ ] Try the attacks: changed price in the request, another customer's order id, admin actions as a customer, direct REST writes with the publishable key. All refused.
- [ ] Confirm no secret is in the browser bundle or git history: search `.next/static` and `git log -p` for each secret value, printing only match counts.
- [ ] Run unit and database tests, type check, lint and build; all clean.
- [ ] Remove test users, orders and uploads. Write launch steps: change the exposed keys, set env values on the host, set the site URL, make the first admin, then retire GitHub Pages with the owner's go-ahead. Commit.

## Added tasks (owner's request, 15 December 2026; done between Task 7 and Task 8)

### Task 7b: Inventory
- [ ] DB tests: an order, its cancellation, an edit and a manual change each leave one history row with the right reason, amount left and order number; stock cannot go below 0; browsers cannot read the history unless admin. Then `0005`, `/admin/inventory`, actions `adjustStock`.

### Task 7c: Offers
- [ ] DB tests: price before, during and after the offer; a stale price is reported; taka off can never reach 0; site price equals database price for the same input. Component tests: countdown shown only when switched on; ends by itself. Then `/admin/offers`, product card, product page, home page.

### Task 7d: Invoice for the customer, save as PDF
- [ ] Another customer's invoice is a 404. Same invoice component for both.
