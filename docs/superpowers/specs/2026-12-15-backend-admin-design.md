# Nandonik — Supabase Backend and Admin Panel Design

Date: 2026-12-15
Status: Approved by owner (stage 1), 2026-12-15
Builds on: `2026-12-14-ecommerce-design.md` (phase 1 UI, finished)

## Intent

The storefront UI is finished and approved, but orders live only in each
customer's browser, login does nothing, and all content is in code. This work
lets the owner take real orders and run the shop without touching code.
(The "why" is our reading; the owner has not corrected it.)

## Decided by the owner

- Supabase for database, login and file storage. No separate backend.
- The storefront design stays as it is. The admin must look good too.
- Everything a normal ecommerce site has, delivered in stages (below).
- Cash on delivery only.
- **Customers give an email when registering. Password reset codes go to that
  email.** No SMS.

## Stages

Each stage is planned, built and released separately. **This document designs
stage 1 in full.** Stages 2 and 3 are outlines and get their own short design.

1. **Shop goes live:** database, customer accounts, real orders, and admin for
   dashboard, orders, products, categories, contact messages and settings.
2. **Marketing and content:** coupons, offer end time, hero banners, FAQ and
   policy text, moderated reviews from delivered orders, wishlist saved to the
   account, order-status emails to customers, orders typed in by the owner
   (phone / Facebook orders).
3. **Growth:** customer list and history, blocked phone numbers, staff accounts
   (orders and stock only), returns, cost price and profit reports, Excel export.

## Non-goals

Online payment (bKash, cards), courier API integration, SMS, multi-vendor,
multi-language. They can be added later.

## Anti-goals

- Changing how the storefront looks.
- Trusting prices, totals, stock or roles sent by the browser.
- Making an account a requirement for ordering.
- An admin that only works on a desktop.

## Approaches

1. **Admin inside the same Next.js app at `/admin`, talking to Supabase
   (chosen).** One codebase, one deploy; reuses the existing colours, form
   fields and order status labels. The admin code is loaded only on admin pages.
2. Separate admin app. Cleaner separation, but two deploys and duplicated
   components for a one-owner shop.
3. Supabase Studio or a ready-made admin tool. Nearly free to build, but English,
   generic-looking, and poor on phones; fails "design will be good".

The owner chose Supabase and handed over the rest of the how; 1 is our call.

## Accounts

- **Register:** name, mobile, email, password (8+), terms. Then a screen asks
  for the 6-digit code sent to the email; the account works after the code is
  entered. This proves the email is right, so a later reset code will arrive.
  "Resend" is available after 60 seconds.
- **Login:** email + password. The current login field changes from mobile to
  email. Reason: mobile numbers are not verified, so they must not identify an
  account.
- **Forgot password:** enter email → 6-digit code → new password → logged in.
  The screen says the same thing whether or not the email has an account.
- **Change password** on the profile page works, and needs the current one.
- **Unfinished registration:** logging in before entering the code sends the
  customer back to the code screen with a new code.
- **Email on the profile page is read-only** in stage 1. Mobile can be changed.
- Mobile is contact information, not unique and not proof of anything. An
  account therefore **never** automatically shows orders placed with the same
  mobile number.
- **Guest orders:** orders placed as a guest on this device are attached to the
  account after login, using order number + mobile (the same pair tracking
  needs). An order already attached to an account is never moved.
- Addresses, profile and avatar already on the device are copied to the account
  at first login if the account has none.
- `/dashboard` requires login, except order tracking, which stays open to
  guests. `/orders`, now a redirect, becomes a guest page for this device's orders.
- The account page text promising that same-mobile orders, wishlist and cart
  move to the account is corrected to match these rules.

## Email sending

Supabase's built-in sender only reaches project team members, at 2 emails an
hour, so the app sends its own mail: Supabase creates each code, and our server
sends it through the owner's Gmail account. Moving to a domain address later
means changing settings only. Emails are Bangla, carry the code, and contain no
link. Sending is rate limited.

Owner's request: a fresh email template whose 6-digit code is easy to copy.
Email apps do not run scripts, so a working "copy" button is impossible; instead
the code is one unbroken piece of text in a large box that selects in one tap,
and it is also in the subject line. The code screen accepts a pasted code.

## Ordering rules

- One database function places an order, in a single transaction. The browser
  sends only product, variant, quantity and the delivery details. The function
  reads prices, works out delivery from the district, checks and reduces stock,
  and saves name, price and picture on each order line so later product edits
  do not alter old orders.
- **Stock is reduced when the order is placed** and returned when it is
  cancelled. Two people buying the last item: one succeeds, the other is told.
- **Price or stock changed since it was added to the cart:** no order is made.
  The checkout shows the new price or stock, updates the cart, and the customer
  confirms again.
- A double click or retry never makes two orders (one key per checkout).
- Limit: 5 orders per mobile per hour and 10 per IP address per hour.
- Order numbers keep the `NDK-123456` form, random and unique.
- **Tracking** needs order number + mobile, and is rate limited.
- **Status:** pending → confirmed → shipped → delivered. Cancel is allowed from
  pending, confirmed or shipped. Delivered and cancelled are final in stage 1.
  Each change records time and who made it. Customers cannot cancel online.
- While pending or confirmed, the admin can correct name, mobile, address,
  quantities, and remove a line; the server recalculates stock and totals at
  the prices saved on the order.
- The owner gets an **email for each new order**, and the open admin shows it
  live. A failed email never blocks an order.

## Admin panel

Bangla, in the site's navy and gold, calmer and denser than the storefront.
Desktop: left sidebar. Phone: bottom tabs, and tables become cards.

```
┌──────────────┬──────────────────────────────────────────────┐
│ নান্দনিক      │ ড্যাশবোর্ড                  [আজ ▾]   🔔 3   │
│              │ ┌────────┐ ┌────────┐ ┌────────┐ ┌────────┐ │
│ ▣ ড্যাশবোর্ড  │ │ বিক্রি   │ │ অর্ডার   │ │ অপেক্ষায় │ │ কম স্টক │ │
│ ▤ অর্ডার   3 │ └────────┘ └────────┘ └────────┘ └────────┘ │
│ ◫ পণ্য       │ ┌─ বিক্রির চার্ট ──────────┐ ┌─ সেরা পণ্য ─┐ │
│ ⊞ ক্যাটাগরি   │ └─────────────────────────┘ └────────────┘ │
│ ✉ মেসেজ      │ নতুন অর্ডার: নম্বর · ক্রেতা · মোট · [কনফার্ম] │
│ ⚙ সেটিংস     │                                              │
└──────────────┴──────────────────────────────────────────────┘
```

- **Dashboard:** today / 7 days / 30 days. Sales count every order that is not
  cancelled, by order date in Dhaka time. Also order count, pending, low stock
  (5 or fewer), sales chart, best sellers, latest orders.
- **Orders:** tabs by status with counts; search by number, name or mobile;
  date filter; pages of 25. Order page: items, customer, tap-to-call and
  WhatsApp, timeline, next-status button, cancel with reason, private note,
  printable invoice.
- **Products:** list with search, category, stock and visibility filters.
  Form: name, link name, category, description, pictures (upload, reorder),
  size / colour / no variants with price, old price, stock and colour picture,
  featured, new, visible or hidden. Stock can be edited in the list.
- **Deleting:** a product that has been ordered is hidden instead of deleted. A
  category with products cannot be deleted.
- **Categories:** name, link name, picture, order, visible or hidden.
- **Settings:** shop phone, email, address, WhatsApp, Facebook page, delivery
  charge inside and outside Dhaka, email for new-order alerts.
- **Messages:** the contact page form currently says "sent" and discards the
  message. It will be saved and listed here, with read / unread and call or
  WhatsApp buttons. Sending is rate limited; if saving fails the customer is told.
- Storefront pages show admin changes on the next page load.

## Data

Existing shapes in `src/types` stay the contract for the UI. Tables:
`categories`, `products` (plus `is_visible`), `product_variants`, `orders`
(plus `user_id`, `checkout_key`, `admin_note`, `cancel_reason`), `order_items`,
`order_status_history`, `profiles`, `addresses`, `user_roles`,
`store_settings` (one row), `contact_messages`, `rate_limits`. Money is whole taka.

Existing products and categories are loaded as starting data with their current
pictures; the owner replaces them in the admin. Sample reviews stay labelled
as samples until stage 2.

## Security

- Row Level Security on every table. Public: read visible products, categories
  and public settings. Customers: their own profile, addresses and orders.
  Orders are written only by database functions.
- `admin_note` and the alert email are never readable by customers.
- Admin role lives in `user_roles`, which no customer can write. It is checked
  on the server for every admin page and action, and again by the database.
- The first admin is made by a one-time script run by the owner after they
  register. There is no public way to become admin.
- The Supabase secret key is server-only and never committed.
- Uploads: JPG, PNG, WebP up to 5 MB. Product pictures: admin only. Avatars:
  each customer only their own.

## Hosting

GitHub Pages cannot run this, so the site moves to a server host. Vercel is the
default, but its free plan is for non-commercial use, so the owner should
check plan cost before launch. Work happens on branch `phase2-backend`; the
current GitHub Pages copy stays up as a demo until launch. At launch its deploy
workflow and the static-build code are removed, with the owner's go-ahead.

## Needed from the owner

Building can start without these; testing with real data needs the first.

1. A Supabase project; its URL and keys go into `.env.local`, not into chat.
2. A Gmail address with an app password, for codes and alerts.
3. Real shop phone, WhatsApp, Facebook page and address.
4. A hosting account at launch.

## Done when

- A guest on a phone can order; the owner gets the email, sees it in the admin,
  moves it to delivered, and the customer sees each step by tracking.
- A customer can register with a code, log in, reset a password by email code,
  and see their orders from another device.
- Tampered prices, another customer's order, and admin actions by a
  non-admin are all refused, shown by tests.
- The owner can add a product with pictures and variants from a phone and see it
  in the shop.
- Existing storefront tests still pass, apart from intended login changes.

## Left to the builder

SQL and function layout, caching, library choices for the chart, component
breakdown, admin spacing and empty states, invoice layout, test setup (Docker is
not installed; PostgreSQL 16 is), and exact Bangla wording.

## Added on request, 15 December 2026

**Inventory.** Every change of stock is written to a history by the database itself (order, returned by cancelling, restock, damage, correction, product edit), with the amount left, who did it and a note. `/admin/inventory` shows each product or variant with its stock, units in total, value at selling price, low and sold-out counts; the owner adds, removes or sets a count there and sees the history. Each product has its own "warn me at" number (5 unless changed). Not included: purchase cost, suppliers, several warehouses.

**Offers.** A product can have one timed offer: percent off or taka off, start, end, and whether the site shows a countdown. It applies to every variant, on the current selling price. The regular price is shown struck through. An order is priced by the database's clock, so an offer can never be used before it starts or after it ends. `/admin/offers` starts an offer for one or many products and lists running, upcoming and ended ones. The home page offer section puts timed offers first; the countdown is on the product card, the product page and the home page.

**Invoice.** The admin prints or saves an order's invoice as PDF; a signed-in customer can do the same for their own order.

**Hero.** Keeps moving while the mouse is over it and, with the header, fits one screen from 768 px up.
