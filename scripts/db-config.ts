import type { ClientConfig } from "pg";

/** Direct connection for migrations and database tests. The site itself never uses this. */
export function dbConfig(): ClientConfig {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const password = process.env.SUPABASE_DB_PASSWORD;
  if (!url || !password) throw new Error("NEXT_PUBLIC_SUPABASE_URL and SUPABASE_DB_PASSWORD must be set in .env.local");
  const ref = new URL(url).hostname.split(".")[0];
  return {
    host: `db.${ref}.supabase.co`,
    user: "postgres",
    password,
    database: "postgres",
    // Supabase signs with its own CA, which Node does not know; the connection is still encrypted.
    ssl: { rejectUnauthorized: false },
  };
}
