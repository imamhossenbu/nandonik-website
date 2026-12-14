import { PackageSearch, ShoppingBag } from "lucide-react";
import { ButtonLink } from "@/components/ui/Button";

/** Closing call-to-action at the bottom of the home page. */
export function HomeCta() {
  return (
    <section className="bg-surface rounded-2xl px-6 py-12 text-center sm:px-12 sm:py-16">
      <h2 className="text-ink mx-auto max-w-2xl text-[28px] leading-tight font-semibold tracking-tight sm:text-5xl">পছন্দের পণ্যটি আজই অর্ডার করুন</h2>
      <p className="text-muted mx-auto mt-3 max-w-xl sm:text-lg">অগ্রিম টাকা ছাড়াই — পণ্য হাতে পেয়ে, দেখে তারপর পেমেন্ট।</p>
      <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
        <ButtonLink href="/shop" variant="cta" size="lg">
          <ShoppingBag className="h-5 w-5" /> এখনই শপিং করুন
        </ButtonLink>
        <ButtonLink href="/dashboard/track" variant="outline" size="lg">
          <PackageSearch className="h-5 w-5" /> অর্ডার ট্র্যাক করুন
        </ButtonLink>
      </div>
    </section>
  );
}
