import "server-only";
import { cookies } from "next/headers";
import { SESSION_ONLY } from "./session-only";

/** Call it before signing in: the session's cookies are stored with the life chosen here. */
export async function setRemember(remember: boolean) {
  const jar = await cookies();
  if (remember) jar.delete(SESSION_ONLY);
  else jar.set(SESSION_ONLY, "1", { path: "/", sameSite: "lax" });
}
