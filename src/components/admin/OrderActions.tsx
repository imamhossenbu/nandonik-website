"use client";

import { AnimatePresence } from "framer-motion";
import { Loader2 } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/Button";
import { fieldCls } from "@/components/ui/FormField";
import { changeStatus } from "@/lib/admin/actions/orders";
import { useAction } from "@/lib/hooks/useAction";
import { cn } from "@/lib/utils/cn";
import type { OrderStatus } from "@/types";
import { ConfirmDialog } from "./ConfirmDialog";

const NEXT: Partial<Record<OrderStatus, { to: OrderStatus; label: string; done: string }>> = {
  pending: { to: "confirmed", label: "অর্ডার কনফার্ম", done: "অর্ডার কনফার্ম হয়েছে" },
  confirmed: { to: "shipped", label: "কুরিয়ারে দেওয়া হয়েছে", done: "অর্ডার এখন ডেলিভারির পথে" },
  shipped: { to: "delivered", label: "ডেলিভারি সম্পন্ন", done: "ডেলিভারি সম্পন্ন হয়েছে" },
};
const REASONS = ["ক্রেতা ফোন ধরেননি", "ক্রেতা নিতে চান না", "ভুল নম্বর বা ঠিকানা", "পণ্য স্টকে নেই"];

/** The next step of an order. `children` are the helpers for that step: calling, copying, printing. */
export function OrderActions({ id, status, children }: { id: string; status: OrderStatus; children?: React.ReactNode }) {
  const { run, busy } = useAction();
  const [cancelling, setCancelling] = useState(false);
  const [reason, setReason] = useState("");
  const next = NEXT[status];
  if (!next) return null;

  return (
    <div className="flex flex-wrap gap-2">
      <Button variant="cta" className="flex-1 whitespace-nowrap sm:flex-none" disabled={busy} onClick={() => run(() => changeStatus(id, status, next.to), next.done)}>
        {busy && !cancelling && <Loader2 className="h-4 w-4 animate-spin" />} {next.label}
      </Button>
      {children}
      <Button variant="ghost" className="text-rose-600 hover:bg-rose-50 hover:no-underline" disabled={busy} onClick={() => setCancelling(true)}>অর্ডার বাতিল</Button>
      <AnimatePresence>{cancelling && (
        <ConfirmDialog
          title="অর্ডারটি বাতিল করবেন?"
          confirmLabel="বাতিল করুন"
          danger
          busy={busy}
          blocked={!reason.trim()}
          onClose={() => setCancelling(false)}
          onConfirm={async () => {
            await run(() => changeStatus(id, status, "cancelled", reason), "অর্ডার বাতিল হয়েছে");
            setCancelling(false);
          }}
        >
          <p>পণ্যগুলো আবার স্টকে ফিরে যাবে। বাতিল অর্ডার আর চালু করা যায় না।</p>
          <div className="mt-3 flex flex-wrap gap-2">
            {REASONS.map((r) => (
              <button key={r} type="button" aria-pressed={reason === r} onClick={() => setReason(r)} className={cn("rounded-full px-3 py-1.5 text-sm ring-1 transition", reason === r ? "bg-ink ring-ink text-white" : "text-ink ring-hairline hover:ring-ink/40")}>{r}</button>
            ))}
          </div>
          <label htmlFor="cancel-reason" className="text-ink mt-4 mb-1.5 block text-sm font-semibold">কারণ</label>
          <input id="cancel-reason" value={reason} maxLength={300} onChange={(e) => setReason(e.target.value)} placeholder="কারণ বেছে নিন বা লিখুন" className={cn(fieldCls, "pl-4")} />
        </ConfirmDialog>
      )}</AnimatePresence>
    </div>
  );
}

/** The one-tap button in lists. Only for new orders: later steps belong to the order's own page. */
export function QuickConfirm({ id }: { id: string }) {
  const { run, busy } = useAction();
  return (
    <button type="button" disabled={busy} onClick={() => run(() => changeStatus(id, "pending", "confirmed"), "অর্ডার কনফার্ম হয়েছে")} className="bg-cta hover:bg-cta-hover inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold whitespace-nowrap text-white transition disabled:opacity-50">
      {busy && <Loader2 className="h-3 w-3 animate-spin" />} কনফার্ম
    </button>
  );
}
