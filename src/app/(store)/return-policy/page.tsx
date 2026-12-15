import type { Metadata } from "next";
import Link from "next/link";
import { CheckCircle2, PackageOpen, XCircle } from "lucide-react";
import { ContentIcon } from "@/components/home/ContentIcon";
import { Faq } from "@/components/info/Faq";
import { PageHero } from "@/components/info/PageHero";
import { Container } from "@/components/ui/Container";
import { RevealStack } from "@/components/ui/RevealStack";
import { getSettings } from "@/lib/api/catalog";
import { getContent } from "@/lib/api/content";
import { fillFaq, fillPhone } from "@/lib/content/read";
import { cn } from "@/lib/utils/cn";

export const metadata: Metadata = { title: "রিটার্ন পলিসি — নান্দনিক" };

function Reasons({ title, items, good }: { title: string; items: { text: string }[]; good?: boolean }) {
  const Icon = good ? CheckCircle2 : XCircle;
  return (
    <div className={cn("rounded-2xl p-6 ring-1 sm:p-8", good ? "bg-emerald-50/70 ring-emerald-200" : "bg-rose-50/70 ring-rose-200")}>
      <h2 className={cn("mb-4 text-xl font-bold", good ? "text-emerald-800" : "text-rose-800")}>{title}</h2>
      <ul className="space-y-3">
        {items.map(({ text }, i) => <li key={i} className="flex gap-3 text-gray-700"><Icon className={cn("mt-0.5 h-5 w-5 shrink-0", good ? "text-emerald-600" : "text-rose-500")} />{text}</li>)}
      </ul>
    </div>
  );
}

/** Every rule here is the owner's own, from the admin panel. */
export default async function ReturnPolicyPage() {
  const [{ phone, deliveryCharge }, { returnFaq, returnPage: c }] = await Promise.all([getSettings(), getContent()]);
  return (
    <>
      <PageHero eyebrow={c.kicker} title={c.title} intro={c.intro} />
      <Container className="py-14 sm:py-16">
        <RevealStack className="space-y-16">
          {c.highlights.length > 0 && (
            <section className="grid gap-5 sm:grid-cols-3">
              {c.highlights.map(({ icon, title, text }, i) => (
                <div key={i} className="flex gap-4 rounded-2xl bg-white p-6 ring-1 ring-navy/8">
                  <span className="bg-navy text-gold grid h-12 w-12 shrink-0 place-items-center rounded-xl"><ContentIcon name={icon} className="h-6 w-6" /></span>
                  <div><h2 className="text-navy font-bold">{title}</h2><p className="mt-1 text-sm text-gray-600">{text}</p></div>
                </div>
              ))}
            </section>
          )}

          {c.steps.length > 0 && (
            <section>
              <h2 className="text-navy mb-8 text-2xl font-bold">{c.stepsTitle}</h2>
              <ol aria-label="রিটার্নের ধাপ" className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
                {c.steps.map(({ icon, title, text }, i) => (
                  <li key={i} className="relative rounded-2xl bg-white p-6 ring-1 ring-navy/8">
                    <span className="bg-cta-gradient absolute -top-3 right-5 grid h-8 w-8 place-items-center rounded-full text-sm font-bold text-white shadow">{i + 1}</span>
                    <ContentIcon name={icon} className="text-gold mb-3 h-7 w-7" />
                    <h3 className="text-navy mb-1.5 font-semibold">{title}</h3>
                    <p className="text-sm leading-relaxed text-gray-600">{fillPhone(text, phone)}</p>
                  </li>
                ))}
              </ol>
            </section>
          )}

          <section className="grid gap-5 lg:grid-cols-2"><Reasons good title={c.yesTitle} items={c.yes} /><Reasons title={c.noTitle} items={c.no} /></section>

          {c.notes.length > 0 && (
            <section>
              <h2 className="text-navy mb-5 text-2xl font-bold">{c.notesTitle}</h2>
              <div className="grid gap-4 sm:grid-cols-2">
                {c.notes.map((n, i) => (
                  <div key={i} className="bg-cream/70 flex gap-4 rounded-xl p-5 ring-1 ring-gold/20">
                    <PackageOpen className="text-gold h-6 w-6 shrink-0" />
                    <div><h3 className="text-navy font-semibold">{n.name}</h3><p className="mt-1 text-sm text-gray-600">{n.text}</p></div>
                  </div>
                ))}
              </div>
            </section>
          )}

          <section className="bg-navy grid gap-6 rounded-2xl p-6 text-white sm:p-10 lg:grid-cols-[1fr_auto] lg:items-center">
            <div><h2 className="text-2xl font-bold">{c.refundTitle}</h2><p className="mt-2 max-w-2xl whitespace-pre-line text-white/80">{c.refundText}</p></div>
            <Link href="/contact" className="bg-cta-gradient inline-flex items-center justify-center rounded-full px-7 py-3 font-semibold text-white shadow-lg">{c.refundButton}</Link>
          </section>

          <Faq items={fillFaq(returnFaq.items, deliveryCharge)} />
        </RevealStack>
      </Container>
    </>
  );
}
