# Nandonik — Ecommerce Store Design

Date: 2026-12-14
Status: Approved by owner (phase 1: UI)

## Intent

A professional, Bangla-first online store for Bangladeshi customers selling
"daily essentials": attar (আতর), umbrellas (ছাতা), rechargeable mini fans
(রিচার্জেবল মিনি ফ্যান), with more categories to come. Orders are paid by
cash on delivery only. The owner wants a polished, premium-feeling store that
can grow, built in three phases: **UI first**, then backend (Supabase), then
an admin panel.

## Goals

- A store that looks premium and trustworthy, matching the owner's banner
  (`public/banners/hero-1.png`).
- Mobile-first: most customers will shop on phones.
- Fast, smooth ordering: browse → add to cart → checkout with name/phone/address
  → order confirmed. No account required.
- Code structured so phase 2 (Supabase) swaps the data source without rewriting UI.

## Non-goals (for now)

- Online payment gateways (bKash, SSLCommerz, cards). COD only.
- Multi-vendor, reviews/ratings system, multi-language toggle.
- Backend and admin panel are later phases, not part of phase 1.

## Anti-goals

- A generic template look. It must feel like this brand (banner style).
- UI that breaks or feels cramped on a phone.
- Trusting prices from the browser (matters from phase 2: totals are computed
  in the database).

## Tech stack (owner's choice)

- Next.js (App Router) + TypeScript + Tailwind CSS
- framer-motion (animation), react-hot-toast (toasts),
  react-loading-skeleton (loading states)
- Supabase (phase 2): Database, Auth, Storage, Row Level Security
- Builder's calls: zustand (cart/wishlist, persisted to localStorage),
  react-hook-form + zod (forms), lucide-react (icons),
  embla-carousel (hero/product sliders), clsx + tailwind-merge

## Approaches considered

1. **Next.js + Supabase, no separate backend** — chosen by owner. Simplest;
   DB, auth, storage and permissions in one service.
2. Next.js + PostgreSQL/Prisma + Auth.js + Cloudinary — more pieces to run.
3. Separate Node/Express backend — unnecessary for this size.

COD only means no payment server code is needed at all.

## Visual design (from the banner)

- Background: soft sky-blue → cream gradient sections, white cards.
- Primary: navy (~`#1e3a5f`) for headings, nav, primary text.
- Accent: gold (~`#c9a54c`) for borders, discount badges, highlights.
- CTA: yellow-orange gradient (~`#fbbf24` → `#f59e0b`) for "এখনই কিনুন" /
  "কার্টে যোগ করুন".
- Fonts: Hind Siliguri (Bangla), Poppins (Latin/numbers), via `next/font`.
- Rounded corners (xl/2xl), soft shadows, subtle sparkle/glow touches.
- All customer-facing text in Bangla; prices shown as `৳১,২০০` style
  (Bangla digits — builder's call, easy to switch).

## Products and variants

Each product has exactly one variant axis (or none):
- Attar: size (3ml / 6ml / 12ml), each with its own price and stock.
- Umbrella, fan: color, each with its own stock and optional own image.

Data shapes mirror the future Supabase tables:

- `categories`: id, name, slug, image
- `products`: id, name, slug, category_id, description, images[],
  base_price, compare_at_price (for "ছাড়" display), variant_type
  ('size' | 'color' | null), is_featured, is_new, created_at
- `product_variants`: id, product_id, label (e.g. "6ml", "নীল"),
  color_hex (optional), price, compare_at_price, stock, image (optional)
- `orders` (phase 2): id, customer_name, phone, district, address, note,
  delivery_zone ('inside_dhaka' | 'outside_dhaka'), delivery_charge,
  subtotal, total, status, created_at
- `order_items` (phase 2): order_id, product_id, variant_id, name, price, qty

Phase 1 uses typed mock data in `src/data/` behind functions in `src/lib/api/`
(e.g. `getProducts()`, `getProductBySlug()`), with an artificial delay so
skeletons are visible. Phase 2 replaces these function bodies with Supabase
queries.

## Pages (phase 1)

- **Layout**: top strip "দেশজুড়ে ক্যাশ অন ডেলিভারি"; header with logo,
  search, wishlist, cart icon with count; footer with contact, categories,
  policies. Mobile: sticky bottom nav (হোম / শপ / কার্ট / অ্যাকাউন্ট).
- **Home `/`**: hero slider (owner's banner + room for more), category cards,
  "বিশেষ ছাড়" (discounted products), "নতুন পণ্য", trust row
  (COD, quality guarantee, easy return), animated on scroll.
- **Shop `/shop`** and **Category `/category/[slug]`**: product grid,
  filter by category and price range, sort (নতুন, দাম কম→বেশি, বেশি→কম),
  skeleton cards while loading; filters in a slide-in sheet on mobile.
- **Search `/search?q=`**: same grid, results by name.
- **Product `/product/[slug]`**: image gallery, name, price with struck-out
  compare price and % off badge, variant picker (size chips / color swatches),
  stock state, quantity, "কার্টে যোগ করুন" (toast) and "এখনই কিনুন"
  (add + go to checkout), description, related products.
- **Cart**: slide-in drawer from header + full page `/cart`; change qty,
  remove, subtotal.
- **Checkout `/checkout`**: name, phone (BD format `01XXXXXXXXX`, validated),
  district (select, 64 districts), full address, note; delivery zone derived
  from district (Dhaka = inside); order summary with delivery charge
  (defaults: ৳৬০ inside Dhaka, ৳১২০ outside, kept in one config file);
  "অর্ডার কনফার্ম করুন". Phase 1: creates a mock order, clears cart.
- **Order success `/order/success`**: order number, summary, "we will call to
  confirm" message.
- **Wishlist `/wishlist`**: saved products (localStorage).
- **Account `/account`**: phase 1 placeholder with login/register UI only
  (optional login; wired in phase 2).
- **404** page in brand style.

## Phase 2 & 3 (outline, designed later)

- Phase 2: Supabase project, tables above, RLS (public read for products;
  insert-only for orders; admin role for writes), order placement via a
  Postgres function that computes totals from DB prices, Supabase Auth
  (optional customer login), Storage for images.
- Phase 3: `/admin` (admin role only): product/variant CRUD with image upload,
  order list and status flow (pending → confirmed → shipped → delivered;
  cancelled / returned), delivery charge settings, banners, sales chart.

## Decisions after review

- **Product photos (owner):** phase 1 uses free stock photos (Unsplash-style,
  freely licensed) matching each product, downloaded into `public/products/`
  as square (1:1) images so nothing depends on hotlinks. Owner's real photos
  replace them later (square preferred).
- **Hero (owner):** built in code, not baked-in text. Each slide = background
  gradient + product-only image + real HTML text (badge, headline, sub-line,
  discount badge, CTA button, trust icons), so it stays readable on phones
  and becomes editable from admin in phase 3. Slide 1 copies the owner's
  banner text; its product image is the right-hand products area cropped
  from `public/banners/hero-1.png`. On mobile: image on top, text below.
- **Policy/contact pages (builder's call):** `/about`, `/contact`,
  `/return-policy` with placeholder Bangla text; real text and phone number
  supplied by owner later.

## Left to the builder

Component breakdown, folder layout under `src/`, exact spacing/colors within
the palette, animation details, logo placeholder (text logo "Nandonik" until
the owner supplies one), number of mock products (enough to fill each
section, ~12–16).
