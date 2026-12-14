"use client";

import { CheckCircle2 } from "lucide-react";
import { useId, useState } from "react";
import { STORE } from "@/config/store";
import { cn } from "@/lib/utils/cn";
import { formatPrice } from "@/lib/utils/format";

/** Splits a description into paragraphs and "• " bullet points. */
function parseDescription(text: string) {
  const lines = text.split("\n").map((l) => l.trim()).filter(Boolean);
  return {
    paragraphs: lines.filter((l) => !l.startsWith("•")),
    bullets: lines.filter((l) => l.startsWith("•")).map((l) => l.replace(/^•\s*/, "")),
  };
}

const TABS = ["পণ্যের বিবরণ", "ডেলিভারি ও রিটার্ন"] as const;

export function ProductInfoTabs({ description }: { description: string }) {
  const id = useId();
  const [tab, setTab] = useState(0);
  const { paragraphs, bullets } = parseDescription(description);

  return (
    <section className="mt-12 rounded-3xl bg-white p-5 ring-1 ring-navy/6 sm:p-8">
      <div role="tablist" aria-label="পণ্যের তথ্য" className="mb-6 flex gap-1 border-b border-navy/8">
        {TABS.map((t, i) => (
          <button
            key={t}
            id={`${id}-tab-${i}`}
            type="button"
            role="tab"
            aria-selected={tab === i}
            aria-controls={`${id}-panel`}
            onClick={() => setTab(i)}
            className={cn(
              "relative -mb-px px-4 py-3 text-[15px] font-semibold transition-colors",
              tab === i ? "text-navy" : "text-gray-500 hover:text-navy",
            )}
          >
            {t}
            {tab === i && <span className="bg-gold absolute inset-x-3 bottom-0 h-0.5 rounded-full" />}
          </button>
        ))}
      </div>

      <div id={`${id}-panel`} role="tabpanel" aria-labelledby={`${id}-tab-${tab}`} className="text-gray-700">
        {tab === 0 ? (
          <div className="grid gap-6 lg:grid-cols-[1.2fr_1fr]">
            <div className="space-y-3 leading-relaxed">
              {paragraphs.map((p) => (
                <p key={p}>{p}</p>
              ))}
            </div>
            {bullets.length > 0 && (
              <ul aria-label="বৈশিষ্ট্য" className="grid gap-2.5 self-start rounded-2xl bg-cream/70 p-5 ring-1 ring-gold/15">
                {bullets.map((b) => (
                  <li key={b} className="flex items-start gap-2.5">
                    <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600" />
                    {b}
                  </li>
                ))}
              </ul>
            )}
          </div>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="rounded-2xl bg-cream/70 p-5 ring-1 ring-gold/15">
              <h3 className="text-navy mb-2 font-semibold">ডেলিভারি</h3>
              <ul className="space-y-1.5 text-sm">
                <li>ঢাকার ভেতরে: {formatPrice(STORE.deliveryCharge.inside_dhaka)} · 1–2 দিন</li>
                <li>ঢাকার বাইরে: {formatPrice(STORE.deliveryCharge.outside_dhaka)} · 2–4 দিন</li>
                <li>সারা দেশে ক্যাশ অন ডেলিভারি — পণ্য হাতে পেয়ে টাকা দিন</li>
              </ul>
            </div>
            <div className="rounded-2xl bg-cream/70 p-5 ring-1 ring-gold/15">
              <h3 className="text-navy mb-2 font-semibold">রিটার্ন</h3>
              <ul className="space-y-1.5 text-sm">
                <li>পণ্যে সমস্যা থাকলে 7 দিনের মধ্যে জানান</li>
                <li>ডেলিভারির সময় পণ্য দেখে নিন</li>
                <li>বিস্তারিত: রিটার্ন পলিসি পেজ</li>
              </ul>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
