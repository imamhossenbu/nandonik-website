"use client";

import Link from "next/link";
import { MessageCircleQuestion } from "lucide-react";
import { Faq } from "@/components/info/Faq";
import { useShop } from "@/lib/shop-data";
import { formatPrice } from "@/lib/utils/format";
import type { StoreSettings } from "@/types";

const faq = (charges: StoreSettings["deliveryCharge"]) => [
  { q: "অর্ডার কীভাবে করব?", a: "পছন্দের পণ্য কার্টে যোগ করে চেকআউটে নাম, মোবাইল নম্বর আর ঠিকানা দিন। এরপর আমাদের প্রতিনিধি ফোন করে অর্ডার নিশ্চিত করবেন।" },
  { q: "অগ্রিম টাকা দিতে হবে?", a: "না। সারা দেশে ক্যাশ অন ডেলিভারি — পণ্য হাতে পেয়ে, দেখে তারপর টাকা দিন।" },
  {
    q: "ডেলিভারি চার্জ কত, কতদিনে পাব?",
    a: `ঢাকার ভেতরে ${formatPrice(charges.inside_dhaka)} (1–2 দিন), ঢাকার বাইরে ${formatPrice(charges.outside_dhaka)} (2–4 দিন)। চেকআউটে জেলা বাছাই করলেই চার্জ নিজে থেকে যোগ হয়।`,
  },
  { q: "অর্ডার কোথায় আছে কীভাবে জানব?", a: "“অর্ডার ট্র্যাক করুন” পেজে অর্ডার নম্বর আর মোবাইল নম্বর দিলেই অর্ডারের বর্তমান অবস্থা দেখতে পাবেন। এই ডিভাইস থেকে করা সব অর্ডার “আমার অর্ডার”-এ থাকে।" },
  { q: "পণ্যে সমস্যা থাকলে কী করব?", a: "ডেলিভারির সময় দেখে নিন — সমস্যা থাকলে তখনই ফেরত দিন। পরে সমস্যা পেলে রিটার্ন পলিসি অনুযায়ী বদলে বা টাকা ফেরত নিতে পারবেন।" },
];

export function HomeFaq() {
  const { deliveryCharge } = useShop().settings;
  return (
    <div className="grid gap-8 lg:grid-cols-[minmax(0,340px)_1fr] lg:gap-12">
      <div className="lg:sticky lg:top-28 lg:self-start">
        <span className="bg-gold-light text-navy grid h-14 w-14 place-items-center rounded-xl">
          <MessageCircleQuestion className="h-7 w-7" />
        </span>
        <p className="text-navy mt-4 text-xl font-bold">কিছু জানার আছে?</p>
        <p className="mt-2 text-gray-600">অর্ডার, ডেলিভারি আর পেমেন্ট নিয়ে সবচেয়ে বেশি যা জানতে চান, তার উত্তর এখানে।</p>
        <Link href="/contact" className="text-navy hover:text-gold mt-4 inline-flex items-center gap-1.5 font-semibold transition-colors">
          আরও প্রশ্ন? যোগাযোগ করুন →
        </Link>
      </div>
      <Faq items={faq(deliveryCharge)} />
    </div>
  );
}
