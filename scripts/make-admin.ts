import { createClient } from "@supabase/supabase-js";

/** Gives a registered customer access to /admin. Run by the owner: npm run make-admin -- you@example.com */
async function main() {
  const email = process.argv[2]?.trim().toLowerCase();
  if (!email?.includes("@")) throw new Error("use: npm run make-admin -- you@example.com");
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SECRET_KEY;
  if (!url || !key) throw new Error("NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SECRET_KEY must be set in .env.local");
  // Over HTTPS, not the database port: that one needs IPv6, which many home connections lack.
  const db = createClient(url, key, { auth: { persistSession: false } });

  const perPage = 1000;
  for (let page = 1; ; page++) {
    const { data, error } = await db.auth.admin.listUsers({ page, perPage });
    if (error) throw error;
    const user = data.users.find((u) => u.email === email);
    if (user) {
      if (!user.email_confirmed_at) throw new Error(`${email} has not entered its email code yet. Finish registering first.`);
      const saved = await db.from("user_roles").upsert({ user_id: user.id, role: "admin" });
      if (saved.error) throw new Error(saved.error.message);
      console.log(`${email} is now an admin. Open /admin.`);
      return;
    }
    if (data.users.length < perPage) throw new Error(`No account with ${email}. Register on the site first.`);
  }
}

main().catch((e) => {
  console.error((e as Error).message);
  process.exit(1);
});
