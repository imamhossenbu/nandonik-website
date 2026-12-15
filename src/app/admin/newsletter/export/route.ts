import { toCsv } from "@/lib/admin/csv";
import { getAdmin } from "@/lib/auth/session";
import { adminClient } from "@/lib/supabase/admin";
import { formatDate } from "@/lib/utils/format";

const STEP = 1000;

/** The whole list as a file for a mailing service. */
export async function GET() {
  if (!(await getAdmin())) return new Response("Not found", { status: 404 });
  const rows: string[][] = [["Email", "Joined"]];
  for (let from = 0; ; from += STEP) {
    const { data, error } = await adminClient().from("subscribers").select("email, created_at").order("created_at").order("id").range(from, from + STEP - 1);
    if (error) {
      console.error("subscribers export:", error.message);
      return new Response("Try again", { status: 500 });
    }
    rows.push(...data.map((s) => [s.email as string, formatDate(s.created_at, true)]));
    if (data.length < STEP) break;
  }
  return new Response(toCsv(rows), { headers: { "content-type": "text/csv; charset=utf-8", "content-disposition": 'attachment; filename="newsletter.csv"', "cache-control": "no-store" } });
}
