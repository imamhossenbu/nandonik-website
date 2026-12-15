# নান্দনিক

A Bangla online shop with cash on delivery: Next.js 16 and Supabase.

## Run it

```bash
npm install
cp .env.example .env.local   # fill in the values
npm run db:migrate           # creates or updates the database
npm run db:seed              # starting products; never changes existing ones
npm run dev                  # http://localhost:3000
```

Make the first admin: register on the site, then `npm run make-admin -- <email>`. The admin panel is at `/admin`.

To look around with sample orders, messages, offers, reviews and newsletter emails: `npm run demo -- add` (prints an admin login). `npm run demo -- clean` removes all of it and returns the stock. Never use it on a shop that is open.

## Check it

| Command | What it does |
|---|---|
| `npm test` | Unit and component tests |
| `npm run test:db` | Database rules and functions. Uses the database in `.env.local`; almost everything is rolled back, and the one test that cannot be cleans up after itself |
| `npm run lint`, `npx tsc --noEmit`, `npm run build` | Style, types, production build |

## Where things are

- `src/app/(store)`: the shop. `src/app/admin`: the admin panel.
- `src/lib/actions`, `src/lib/auth`: what customers can do. `src/lib/admin`: what only the admin can do; every function checks first.
- `supabase/migrations`: tables, access rules and database functions. Orders, stock and prices change only through these functions. Add a new numbered file; never edit one that has run.
- `src/lib/email`: code and order emails.

Going live: [docs/launch.md](docs/launch.md).
