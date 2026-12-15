"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import toast from "react-hot-toast";
import type { ActionResult } from "@/lib/action-result";

/** Runs an admin action: shows the result and reloads the page's data, also after a refusal, so the screen is never out of date. */
export function useAction() {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const run = async <T,>(action: () => Promise<ActionResult<T>>, success?: string): Promise<ActionResult<T>> => {
    setBusy(true);
    const r = await action().catch(() => ({ ok: false as const, error: "ইন্টারনেট সংযোগ দেখে আবার চেষ্টা করুন" }) as ActionResult<T>);
    setBusy(false);
    if (!r.ok) toast.error(r.error);
    else if (success) toast.success(success);
    router.refresh();
    return r;
  };
  return { run, busy };
}
