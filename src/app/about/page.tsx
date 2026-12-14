import type { Metadata } from "next";
import { InfoPage } from "@/components/ui/InfoPage";
import { STORE } from "@/config/store";

export const metadata: Metadata = { title: "আমাদের সম্পর্কে — Nandonik" };

export default function AboutPage() {
  return (
    <InfoPage title="আমাদের সম্পর্কে">
      <p>{STORE.name} — {STORE.tagline}। আমরা প্রতিদিনের দরকারি পণ্য — আতর, ছাতা, রিচার্জেবল মিনি ফ্যান — যাচাই করে প্রিমিয়াম কোয়ালিটি ও সাশ্রয়ী মূল্যে আপনার দোরগোড়ায় পৌঁছে দিই।</p>
      <h2>আমাদের প্রতিশ্রুতি</h2>
      <ul>
        <li>প্রতিটি পণ্য পাঠানোর আগে যাচাই করা হয়</li>
        <li>সারাদেশে ক্যাশ অন ডেলিভারি — পণ্য হাতে পেয়ে টাকা দিন</li>
        <li>সমস্যা হলে সহজ রিটার্ন</li>
      </ul>
      <p className="text-sm text-gray-500">(নমুনা লেখা — দোকানের আসল তথ্য দিয়ে বদলানো হবে।)</p>
    </InfoPage>
  );
}
