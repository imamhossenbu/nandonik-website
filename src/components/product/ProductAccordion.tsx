"use client";

import { AnimatePresence, motion } from "framer-motion";
import { Check, Plus } from "lucide-react";
import Link from "next/link";
import { useId, useState } from "react";
import { useShop } from "@/lib/shop-data";
import { cn } from "@/lib/utils/cn";
import { formatPrice } from "@/lib/utils/format";

/** Splits a description into paragraphs and "• " bullet points. */
export function parseDescription(text: string) {
  const lines = text.split("\n").map((l) => l.trim()).filter(Boolean);
  return {
    paragraphs: lines.filter((l) => !l.startsWith("•")),
    bullets: lines.filter((l) => l.startsWith("•")).map((l) => l.replace(/^•\s*/, "")),
  };
}

function Item({ title, open, onToggle, children }: { title: string; open: boolean; onToggle: () => void; children: React.ReactNode }) {
  const id = useId();
  return (
    <div className="border-hairline border-b">
      <h3>
        <button
          type="button"
          id={`${id}-h`}
          aria-expanded={open}
          aria-controls={`${id}-p`}
          onClick={onToggle}
          className="text-ink flex w-full items-center justify-between gap-4 py-4 text-left text-[17px] font-semibold"
        >
          {title}
          <Plus className={cn("h-5 w-5 shrink-0 transition-transform duration-300", open && "rotate-45")} />
        </button>
      </h3>
      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            id={`${id}-p`}
            role="region"
            aria-labelledby={`${id}-h`}
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
            className="overflow-hidden"
          >
            <div className="text-muted pb-5 text-[15px] leading-relaxed">{children}</div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

/** Product details as an accordion: description open, the rest folded. */
export function ProductAccordion({ description }: { description: string }) {
  const { settings } = useShop();
  const { paragraphs, bullets } = parseDescription(description);
  const [open, setOpen] = useState<Record<string, boolean>>({ details: true });
  const toggle = (k: string) => setOpen((o) => ({ ...o, [k]: !o[k] }));

  return (
    <div className="border-hairline border-t">
      <Item title="পণ্যের বিবরণ" open={!!open.details} onToggle={() => toggle("details")}>
        <div className="space-y-3">
          {paragraphs.map((p) => (
            <p key={p}>{p}</p>
          ))}
          {bullets.length > 0 && (
            <ul aria-label="বৈশিষ্ট্য" className="space-y-2 pt-1">
              {bullets.map((b) => (
                <li key={b} className="text-ink flex items-start gap-2.5">
                  <Check className="mt-1 h-4 w-4 shrink-0 text-emerald-600" strokeWidth={3} />
                  {b}
                </li>
              ))}
            </ul>
          )}
        </div>
      </Item>
      <Item title="ডেলিভারি ও রিটার্ন" open={!!open.delivery} onToggle={() => toggle("delivery")}>
        <ul className="space-y-1.5">
          <li>ঢাকার ভেতরে {formatPrice(settings.deliveryCharge.inside_dhaka)} · 1–2 দিনে ডেলিভারি</li>
          <li>ঢাকার বাইরে {formatPrice(settings.deliveryCharge.outside_dhaka)} · 2–4 দিনে ডেলিভারি</li>
          <li>সারা দেশে ক্যাশ অন ডেলিভারি — পণ্য হাতে পেয়ে, দেখে টাকা দিন</li>
          <li>পণ্যে সমস্যা থাকলে 7 দিনের মধ্যে জানান, বদলে দেব</li>
        </ul>
        <Link href="/return-policy" className="text-cta mt-3 inline-block font-medium hover:underline">রিটার্ন পলিসি পড়ুন →</Link>
      </Item>
      <Item title="অর্ডার কীভাবে করবেন" open={!!open.how} onToggle={() => toggle("how")}>
        <ol className="list-decimal space-y-1.5 pl-5">
          <li>সাইজ / রং বেছে &ldquo;এখনই কিনুন&rdquo; চাপুন</li>
          <li>নাম, মোবাইল আর ঠিকানা দিন — অ্যাকাউন্ট লাগবে না</li>
          <li>আমরা ফোন করে কনফার্ম করব, তারপর পাঠিয়ে দেব</li>
        </ol>
      </Item>
    </div>
  );
}
