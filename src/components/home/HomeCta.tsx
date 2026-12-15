import { PackageSearch, ShoppingBag } from "lucide-react";
import { DEFAULTS, type SiteContent } from "@/lib/content/defaults";
import { ButtonLink } from "@/components/ui/Button";

/** Closing call-to-action at the bottom of the home page. */
export function HomeCta({ content: c = DEFAULTS.cta }: { content?: SiteContent["cta"] }) {
  return (
    <section className="bg-surface rounded-2xl px-6 py-12 text-center sm:px-12 sm:py-16">
      <h2 className="text-ink mx-auto max-w-2xl text-[28px] leading-tight font-semibold tracking-tight sm:text-5xl">{c.title}</h2>
      <p className="text-muted mx-auto mt-3 max-w-xl sm:text-lg">{c.text}</p>
      <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
        <ButtonLink href={c.href} variant="cta" size="lg">
          <ShoppingBag className="h-5 w-5" /> {c.button}
        </ButtonLink>
        <ButtonLink href={c.href2} variant="outline" size="lg">
          <PackageSearch className="h-5 w-5" /> {c.button2}
        </ButtonLink>
      </div>
    </section>
  );
}
