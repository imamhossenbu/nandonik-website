"use client";

import { AnimatePresence, motion } from "framer-motion";
import { CircleCheck, Loader2, PencilLine } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useEffectEvent, useRef, useState } from "react";
import { ReviewForm } from "@/components/orders/ReviewForm";
import { REVIEW_STATE } from "@/components/orders/review-state";
import { Button, buttonClasses } from "@/components/ui/Button";
import { findMyPurchase, type Purchase } from "@/lib/actions/reviews";
import { writeId } from "@/lib/reviews";
import { cn } from "@/lib/utils/cn";
import { useOrdersStore } from "@/store/orders";

/** Anyone may press it; whether they bought the product is looked up then, and the reason is said when they cannot write. */
export function WriteReview({ productId }: { productId: string }) {
  const pathname = usePathname();
  const box = useRef<HTMLDivElement>(null);
  const [busy, setBusy] = useState(false);
  const [found, setFound] = useState<Purchase | null>(null);
  const [sent, setSent] = useState(false);

  const start = async () => {
    setBusy(true);
    setSent(false);
    setFound(await findMyPurchase(productId, useOrdersStore.getState().orders.map((o) => o.id)).catch(() => ({ state: "error" as const })));
    setBusy(false);
  };
  const fromLink = useEffectEvent(() => {
    if (window.location.hash !== `#${writeId}`) return;
    box.current?.scrollIntoView({ block: "center" });
    start();
  });
  // After the page has settled, so the form is where it scrolls to.
  useEffect(() => {
    const t = setTimeout(fromLink, 100);
    return () => clearTimeout(t);
  }, []);

  return (
    <div ref={box} id={writeId} className="scroll-mt-28">
      {!found && !sent && <Button type="button" variant="outline" disabled={busy} onClick={start}>{busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <PencilLine className="h-4 w-4" />} রিভিউ লিখুন</Button>}
      <AnimatePresence mode="wait" initial={false}>
        {sent ? (
          <motion.p key="sent" role="status" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="flex items-start gap-2 rounded-2xl bg-emerald-50 p-4 text-left text-sm text-emerald-800"><CircleCheck className="mt-0.5 h-4 w-4 shrink-0" /> ধন্যবাদ! আমরা দেখে অনুমোদন করলে আপনার রিভিউ এখানে দেখাবে।</motion.p>
        ) : found && (
          <motion.div key={found.state} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.25 }} className="rounded-2xl bg-white p-4 text-left ring-1 ring-black/8 sm:p-5">
            {found.state === "ready" && (
              <>
                {found.mine && <p className="text-muted mb-3 flex flex-wrap items-center gap-2 text-sm">আপনি আগে লিখেছেন, চাইলে বদলাতে পারেন <span className={cn("rounded-full px-2 py-px text-xs ring-1", REVIEW_STATE[found.mine.status].cls)}>{REVIEW_STATE[found.mine.status].text}</span></p>}
                <ReviewForm orderId={found.orderId} productId={productId} mine={found.mine} onCancel={() => setFound(null)} onSent={() => { setFound(null); setSent(true); }} />
              </>
            )}
            {found.state === "waiting" && <Note title="পণ্যটি এখনো পথে আছে" text="হাতে পাওয়ার পর এখানে রিভিউ লিখতে পারবেন।"><Link href="/orders" className={buttonClasses({ variant: "outline", size: "sm" })}>অর্ডার দেখুন</Link></Note>}
            {found.state === "error" && <Note title="এখন দেখা যাচ্ছে না" text="একটু পরে আবার চেষ্টা করুন।"><Button type="button" size="sm" variant="outline" disabled={busy} onClick={start}>আবার চেষ্টা করুন</Button></Note>}
            {found.state === "none" && (found.signedIn
              ? <Note title="আপনার অর্ডারে এই পণ্য নেই" text="যাঁরা এই পণ্য কিনে হাতে পেয়েছেন, শুধু তাঁরাই রিভিউ দিতে পারেন। লগইন ছাড়া কিনে থাকলে যে ফোন বা কম্পিউটার থেকে অর্ডার করেছিলেন, সেখান থেকে লিখুন।" />
              : <Note title="আগে লগইন করুন" text="যাঁরা এই পণ্য কিনে হাতে পেয়েছেন, শুধু তাঁরাই রিভিউ দিতে পারেন। লগইন ছাড়া কিনে থাকলে যে ফোন বা কম্পিউটার থেকে অর্ডার করেছিলেন, সেখান থেকে লিখুন।"><Link href={`/account?next=${encodeURIComponent(`${pathname}#${writeId}`)}`} className={buttonClasses({ variant: "cta", size: "sm" })}>লগইন করুন</Link></Note>)}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

const Note = ({ title, text, children }: { title: string; text: string; children?: React.ReactNode }) => (
  <div role="status">
    <p className="text-ink font-semibold">{title}</p>
    <p className="text-muted mt-1 text-sm">{text}</p>
    {children && <div className="mt-3">{children}</div>}
  </div>
);
