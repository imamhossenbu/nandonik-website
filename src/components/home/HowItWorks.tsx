"use client";

import { DEFAULTS, type SiteContent } from "@/lib/content/defaults";
import { useShop } from "@/lib/shop-data";
import { formatPrice } from "@/lib/utils/format";
import { ContentIcon } from "./ContentIcon";

/** Cash-on-delivery explained in three steps. */
export function HowItWorks({ content: c = DEFAULTS.steps }: { content?: SiteContent["steps"] }) {
  const charges = useShop().settings.deliveryCharge;
  return (
    <section className="bg-ink overflow-hidden rounded-2xl px-6 py-10 text-white sm:px-12 sm:py-14">
      <div className="flex flex-col gap-3 lg:flex-row lg:items-end lg:justify-between">
        <div>
          {c.kicker && <p className="font-latin text-gold mb-2 text-sm font-semibold tracking-widest">{c.kicker}</p>}
          <h2 className="text-[28px] leading-tight font-semibold tracking-tight sm:text-[40px]">{c.title}</h2>
        </div>
        {c.showCharges && <p className="text-sm text-white/80 sm:text-base">
          ডেলিভারি চার্জ: ঢাকার ভেতরে <strong className="text-white">{formatPrice(charges.inside_dhaka)}</strong> · ঢাকার বাইরে <strong className="text-white">{formatPrice(charges.outside_dhaka)}</strong>
        </p>}
      </div>
      <ol className="mt-8 grid gap-3 sm:gap-4 md:grid-cols-3">
        {c.items.map(({ icon, title, text }, i) => (
          <li key={title} className="rounded-xl bg-white/[0.06] p-5 ring-1 ring-white/10 sm:p-6">
            <div className="flex items-center justify-between">
              <span className="grid h-11 w-11 place-items-center rounded-full bg-white text-ink">
                <ContentIcon name={icon} className="h-5 w-5" />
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
