"use client";

import { AnimatePresence } from "framer-motion";
import { Check, EyeOff, Trash2 } from "lucide-react";
import { useState } from "react";
import { deleteReview, updateReview } from "@/lib/admin/actions/reviews";
import type { AdminReview } from "@/lib/admin/reviews";
import { useAction } from "@/lib/hooks/useAction";
import { cn } from "@/lib/utils/cn";
import { ConfirmDialog } from "./ConfirmDialog";
import { Toggle } from "./Switch";

const btn = "flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-medium transition active:scale-[.98] disabled:opacity-50";

export function ReviewActions({ review: r }: { review: Pick<AdminReview, "id" | "name" | "status" | "onHome"> }) {
  const { run, busy } = useAction();
  const [asking, setAsking] = useState(false);
  return (
    <div className="flex flex-wrap items-center gap-2">
      {r.status !== "approved" && <button type="button" disabled={busy} onClick={() => run(() => updateReview(r.id, { status: "approved" }), "অনুমোদন হয়েছে, দোকানে দেখা যাচ্ছে")} className={cn(btn, "bg-cta hover:bg-cta-hover text-white")}><Check className="h-4 w-4" /> অনুমোদন দিন</button>}
      {r.status !== "hidden" && <button type="button" disabled={busy} onClick={() => run(() => updateReview(r.id, { status: "hidden" }), "রিভিউটি লুকানো হয়েছে")} className={cn(btn, "text-ink hover:bg-surface ring-1 ring-black/10")}><EyeOff className="h-4 w-4" /> লুকান</button>}
      <button type="button" disabled={busy} onClick={() => setAsking(true)} className={cn(btn, "text-rose-600 hover:bg-rose-50")}><Trash2 className="h-4 w-4" /> মুছুন</button>
      {r.status === "approved" && (
        <span className="text-muted flex items-center gap-2.5 text-sm sm:ml-auto">হোম পেজেও দেখান <Toggle label={`${r.name} এর রিভিউ হোম পেজে দেখান`} checked={r.onHome} disabled={busy} onChange={(onHome) => run(() => updateReview(r.id, { onHome }), onHome ? "হোম পেজেও দেখাবে" : "শুধু পণ্যের পাতায় দেখাবে")} /></span>
      )}
      <AnimatePresence>{asking && <ConfirmDialog title="রিভিউটি মুছবেন?" confirmLabel="মুছুন" danger busy={busy} onClose={() => setAsking(false)} onConfirm={async () => { await run(() => deleteReview(r.id), "রিভিউ মুছে ফেলা হয়েছে"); setAsking(false); }}>এটি আর ফেরানো যাবে না। শুধু দোকান থেকে সরাতে চাইলে “লুকান” বেছে নিন।</ConfirmDialog>}</AnimatePresence>
    </div>
  );
}
