import { HandCoins, PhoneCall, ShoppingBag } from "lucide-react";

const STEPS = [
  { icon: ShoppingBag, title: "পণ্য বেছে অর্ডার করুন", text: "নাম, মোবাইল আর ঠিকানা দিলেই হবে — অ্যাকাউন্ট খোলা লাগবে না।" },
  { icon: PhoneCall, title: "আমরা ফোন করে কনফার্ম করব", text: "অর্ডারের পর আমাদের প্রতিনিধি ফোন করে সব নিশ্চিত করবেন।" },
  { icon: HandCoins, title: "হাতে পেয়ে টাকা দিন", text: "পণ্য দেখে, মিলিয়ে তারপর ডেলিভারি ম্যানকে পেমেন্ট করুন।" },
];

/** Cash-on-delivery explained in three steps. */
export function HowItWorks() {
  return (
    <section className="bg-ink overflow-hidden rounded-2xl px-6 py-10 text-white sm:px-12 sm:py-14">
      <div className="flex flex-col gap-3 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <p className="font-latin text-gold text-sm font-semibold tracking-widest">CASH ON DELIVERY</p>
          <h2 className="mt-2 text-[28px] leading-tight font-semibold tracking-tight sm:text-[40px]">অগ্রিম টাকা লাগবে না</h2>
        </div>
        <p className="text-sm text-white/80 sm:text-base">
          ডেলিভারি চার্জ: ঢাকার ভেতরে <strong className="text-white">৳60</strong> · ঢাকার বাইরে <strong className="text-white">৳120</strong>
        </p>
      </div>
      <ol className="mt-8 grid gap-3 sm:gap-4 md:grid-cols-3">
        {STEPS.map(({ icon: Icon, title, text }, i) => (
          <li key={title} className="rounded-xl bg-white/[0.06] p-5 ring-1 ring-white/10 sm:p-6">
            <div className="flex items-center justify-between">
              <span className="grid h-11 w-11 place-items-center rounded-full bg-white text-ink">
                <Icon className="h-5 w-5" />
              </span>
              <span className="font-latin text-3xl font-semibold text-white/25">0{i + 1}</span>
            </div>
            <p className="mt-4 text-lg font-semibold">{title}</p>
            <p className="mt-1 text-sm text-white/80">{text}</p>
          </li>
        ))}
      </ol>
    </section>
  );
}
