"use client";

import Link from "next/link";
import { MessageCircleQuestion } from "lucide-react";
import { Faq } from "@/components/info/Faq";
import { useShop } from "@/lib/shop-data";
import { DEFAULTS, type SiteContent } from "@/lib/content/defaults";
import { fillFaq } from "@/lib/content/read";

export function HomeFaq({ content: c = DEFAULTS.faq }: { content?: SiteContent["faq"] }) {
  const { deliveryCharge } = useShop().settings;
  return (
    <div className="grid gap-8 lg:grid-cols-[minmax(0,340px)_1fr] lg:gap-12">
      <div className="lg:sticky lg:top-28 lg:self-start">
        <span className="bg-gold-light text-navy grid h-14 w-14 place-items-center rounded-xl">
          <MessageCircleQuestion className="h-7 w-7" />
        </span>
        <p className="text-navy mt-4 text-xl font-bold">{c.asideTitle}</p>
        <p className="mt-2 text-gray-600">{c.asideText}</p>
        <Link href="/contact" className="text-navy hover:text-gold mt-4 inline-flex items-center gap-1.5 font-semibold transition-colors">
          আরও প্রশ্ন? যোগাযোগ করুন →
        </Link>
      </div>
      <Faq title={c.title} items={fillFaq(c.items, deliveryCharge)} />
    </div>
  );
}
