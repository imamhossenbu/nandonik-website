import Image from "next/image";
import Link from "next/link";
import { PackageSearch } from "lucide-react";

/** Closing promo at the bottom of the home page: the owner's all-products banner (its text and button are part of the image). */
export function HomeCta() {
  return (
    <section>
      <Link href="/shop" className="group bg-surface relative block overflow-hidden rounded-2xl">
        <Image
          src="/hero/promo-all-v1.webp"
          alt="স্পেশাল অফার — নিত্যপ্রয়োজনীয় সব পণ্য একসাথে। দেশজুড়ে ক্যাশ অন ডেলিভারি ও সেরা মানের নিশ্চয়তা। এখনই অর্ডার করুন"
          width={2400}
          height={1350}
          sizes="(min-width: 1280px) 1216px, 100vw"
          className="h-auto w-full transition-transform duration-700 ease-out group-hover:scale-[1.02]"
        />
      </Link>
      <p className="text-muted mt-4 text-center text-[15px]">
        আগে অর্ডার করেছেন?{" "}
        <Link href="/dashboard/track" className="text-cta inline-flex items-center gap-1 font-medium hover:underline">
          <PackageSearch className="h-4 w-4" /> অর্ডার ট্র্যাক করুন
        </Link>
      </p>
    </section>
  );
}
