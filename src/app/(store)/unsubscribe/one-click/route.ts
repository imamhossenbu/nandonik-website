import { unsubscribe } from "@/lib/actions/newsletter";

/** Called by email apps when someone presses their own "unsubscribe" button. Only POST: scanners open every link in an email. */
export async function POST(request: Request) {
  const r = await unsubscribe(new URL(request.url).searchParams.get("t") ?? "");
  return new Response(null, { status: r.ok ? 200 : 400 });
}
