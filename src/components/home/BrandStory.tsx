import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { DEFAULTS, type SiteContent } from "@/lib/content/defaults";

/** Editorial "who we are" block: layered photos beside a short story and three promises. */
export function BrandStory({ content: c = DEFAULTS.story }: { content?: SiteContent["story"] }) {
  return (
    <section className="grid items-center gap-10 lg:grid-cols-2 lg:gap-16">
      <div className="relative mx-auto aspect-[5/4] w-full max-w-xl">
        <div className="absolute top-0 left-0 h-[82%] w-[68%] overflow-hidden rounded-2xl">
          <Image src={c.photo1} alt="" fill sizes="(min-width: 1024px) 30vw, 70vw" className="object-cover" />
        </div>
        <div className="absolute right-0 bottom-0 h-[62%] w-[52%] overflow-hidden rounded-2xl ring-8 ring-white">
          <Image src={c.photo2} alt="" fill sizes="(min-width: 1024px) 24vw, 55vw" className="object-cover" />
        </div>
      </div>
      <div>
        {c.kicker && <p className="font-latin text-gold text-sm font-semibold tracking-widest">{c.kicker}</p>}
        <h2 className="text-ink mt-2 text-[28px] leading-tight font-semibold tracking-tight text-balance sm:text-[40px]">
          {c.title}
        </h2>
        <p className="text-muted mt-4 max-w-lg text-[17px] leading-relaxed whitespace-pre-line">
          {c.text}
        </p>
        <ul aria-label="আমাদের প্রতিশ্রুতি" className="border-hairline mt-8 grid grid-cols-3 gap-4 border-t pt-6">
          {c.promises.map((p) => (
            <li key={p.value}>
              <p className="text-ink text-2xl font-semibold tracking-tight sm:text-3xl">{p.value}</p>
              <p className="text-muted mt-1 text-sm">{p.text}</p>
            </li>
          ))}
        </ul>
        <Link href={c.href} className="text-cta mt-8 inline-flex items-center gap-1.5 text-[17px] font-medium hover:gap-2.5 hover:underline">
          {c.button} <ArrowRight className="h-4 w-4" />
        </Link>
      </div>
    </section>
  );
}
