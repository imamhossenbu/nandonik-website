import { Banknote, PackageSearch, RotateCcw, ShoppingBag, Truck } from "lucide-react";
import { ButtonLink } from "@/components/ui/Button";

const PERKS = [
  { icon: Banknote, text: "ক্যাশ অন ডেলিভারি" },
  { icon: Truck, text: "সারা দেশে ডেলিভারি" },
  { icon: RotateCcw, text: "7 দিনে সহজ রিটার্ন" },
];

/** Closing call-to-action band at the bottom of the home page. */
export function HomeCta() {
  return (
    <section className="relative overflow-hidden rounded-3xl bg-[linear-gradient(110deg,#fcf8ec_0%,#fcf8ec_45%,#daecf6_100%)] px-6 py-12 ring-1 ring-gold/20 sm:px-12 sm:py-16">
      <div aria-hidden className="pointer-events-none absolute -top-24 -right-20 h-72 w-72 rounded-full border border-gold/40" />
      <div aria-hidden className="pointer-events-none absolute -right-6 -bottom-32 h-72 w-72 rounded-full border border-gold/25" />
      <div aria-hidden className="pointer-events-none absolute -bottom-20 -left-16 h-56 w-56 rounded-full bg-gold/10 blur-2xl" />
      <div className="relative mx-auto max-w-3xl text-center">
        <span className="bg-navy text-gold-light font-latin inline-flex rounded-full px-3.5 py-1 text-xs font-semibold tracking-wide ring-2 ring-gold/50">ORDER TODAY</span>
        <h2 className="text-navy mt-4 text-3xl leading-tight font-bold sm:text-5xl">পছন্দের পণ্যটি আজই অর্ডার করুন</h2>
        <p className="mx-auto mt-3 max-w-xl text-gray-600 sm:text-lg">অগ্রিম টাকা ছাড়াই অর্ডার করুন — পণ্য হাতে পেয়ে, দেখে তারপর পেমেন্ট।</p>
        <ul className="mt-6 flex flex-wrap justify-center gap-2.5">
          {PERKS.map(({ icon: Icon, text }) => (
            <li key={text} className="text-navy flex items-center gap-2 rounded-full bg-white/80 px-4 py-2 text-sm font-medium ring-1 ring-navy/8">
              <Icon className="text-gold h-4 w-4" />
              {text}
            </li>
          ))}
        </ul>
        <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
          <ButtonLink href="/shop" variant="cta" size="lg" className="group">
            <ShoppingBag className="h-5 w-5" /> এখনই শপিং করুন
            <span aria-hidden className="transition-transform group-hover:translate-x-1">→</span>
          </ButtonLink>
          <ButtonLink href="/order/track" variant="outline" size="lg">
            <PackageSearch className="h-5 w-5" /> অর্ডার ট্র্যাক করুন
          </ButtonLink>
        </div>
      </div>
    </section>
  );
}
