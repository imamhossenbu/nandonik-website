# Admin polish, editable home page, reviews, newsletter

Date: 2026-12-15. Status: the owner asked for this directly and handed over the choices ("think kore banao").

## Why

The owner used the panel and found it unfinished: browser-default controls, no placeholders, abrupt changes, weak
filters, an order list that does not show how to open an order, and a home page only a programmer can change.

## What changes

1. **Login:** "remember me" (on by default; off = signed out when the browser closes). "Forgot password" sits beside it.
   An admin lands in `/admin` after login. Logout is a red button everywhere.
2. **No browser-default controls** anywhere: select, checkbox, date, date and time, date range, price range,
   disclosure, scrollbar, search clear button. One set of shared components in `src/components/ui`.
3. **Motion:** page entrance, sliding tab pill, dialogs and drawers that open and close, list changes. All off for
   visitors who ask for reduced motion.
4. **Filters** apply as you change them (no search button), show as removable chips, and live in the address bar.
   Orders: text, dates, district, amount, member/guest, sort. Products: category, stock, offer, sort. Inventory:
   category, sort. Dashboard: presets plus any dates. Shop price: a two-handle slider over a small price histogram.
5. **Orders:** the whole row opens the order and has a visible "বিস্তারিত" button. The order page starts with what to do
   now, then items, customer, copy-for-courier, buyer history, activity.
6. **Home page editor** (`/admin/home`): order and visibility of sections, and every text and picture in them,
   the top strip and footer text. Stored per section as JSON in `site_content`; checked by one schema when saved and
   when read; a missing or broken value falls back to the text in code, so the shop never breaks.
7. **Reviews:** only for a product in a *delivered* order, by the account that owns it or, for a guest order, the device that
   holds its secret id. One per product per order. Shown only after the admin approves. The labelled samples
   disappear by themselves when the first real review is approved.
8. **Newsletter:** sign-up on the home page; list, search, delete and CSV in the admin. Sending campaigns is not
   part of this (Gmail allows about 500 a day; a mailing service is the right tool).

## Security

New tables have Row Level Security and no browser access; they are read and written only on the server after a role check,
or by `add_review`, which checks the purchase itself. Sign-up and review sending are rate limited and never reveal
whether an email is already on the list.
