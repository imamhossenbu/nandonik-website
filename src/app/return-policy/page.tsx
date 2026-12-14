import type { Metadata } from "next";
import { InfoPage } from "@/components/ui/InfoPage";

export const metadata: Metadata = { title: "রিটার্ন পলিসি — Nandonik" };

export default function ReturnPolicyPage() {
  return (
    <InfoPage title="রিটার্ন পলিসি">
      <p>পণ্য হাতে পাওয়ার পর কোনো সমস্যা থাকলে 7 দিনের মধ্যে আমাদের জানান।</p>
      <h2>কখন রিটার্ন করা যাবে</h2>
      <ul>
        <li>পণ্য ভাঙা বা ত্রুটিপূর্ণ অবস্থায় পৌঁছালে</li>
        <li>অর্ডারের সাথে ভিন্ন পণ্য বা সাইজ/রং এলে</li>
      </ul>
      <h2>কখন রিটার্ন করা যাবে না</h2>
      <ul>
        <li>আতরের সিল খোলা বা ব্যবহার করা হলে</li>
        <li>7 দিন পার হয়ে গেলে</li>
      </ul>
      <p className="text-sm text-gray-500">(নমুনা লেখা — দোকানের আসল পলিসি দিয়ে বদলানো হবে।)</p>
    </InfoPage>
  );
}
