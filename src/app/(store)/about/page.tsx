import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, PackageCheck, RotateCcw } from "lucide-react";
import { ContentIcon } from "@/components/home/ContentIcon";
import { PageHero } from "@/components/info/PageHero";
import { ButtonLink } from "@/components/ui/Button";
import { Container } from "@/components/ui/Container";
import { RevealStack } from "@/components/ui/RevealStack";
import { getCategories } from "@/lib/api/categories";
import { getContent } from "@/lib/api/content";
import { paragraphs } from "@/lib/content/read";
import { formatNumber } from "@/lib/utils/format";

export const metadata: Metadata = { title: "আমাদের সম্পর্কে — নান্দনিক" };

const Heading = ({ title, text }: { title: string; text: string }) => (
  <div className="mb-8 text-center">
    <h2 className="text-navy text-3xl font-bold">{title}</h2>
    {text && <p className="mt-2 text-gray-600">{text}</p>}
  </div>
);

/** The texts are the owner's, from the admin panel; the pictures are those of the categories. */
export default async function AboutPage() {
  const [categories, { aboutPage: c }] = await Promise.all([getCategories(), getContent()]);
  const note = new Map(c.notes.map((n) => [n.category, n.text]));
  return (
    <>
      <PageHero eyebrow={c.kicker} title={c.title} intro={c.intro} />
      <Container className="py-14 sm:py-20">
        <RevealStack className="space-y-20">
          <section className="grid items-center gap-10 lg:grid-cols-2">
            <div className="space-y-4 leading-relaxed text-gray-700">
              {c.storyKicker && <p className="text-gold text-sm font-semibold tracking-wide">{c.storyKicker}</p>}
              <h2 className="text-navy text-3xl font-bold">{c.storyTitle}</h2>
              {paragraphs(c.story).map((p, i) => <p key={i} className="whitespace-pre-line">{p}</p>)}
            </div>
            <div className="grid grid-cols-2 gap-4">
              {categories.map((x, i) => (
                <div key={x.id} className={`relative aspect-[4/5] overflow-hidden rounded-2xl ring-1 ring-navy/8 ${i % 2 ? "mt-8" : ""}`}>
                  <Image src={x.image} alt={x.name} fill sizes="(min-width: 1024px) 25vw, 50vw" className="object-cover" />
                  <span className="text-navy absolute bottom-3 left-3 rounded-full bg-white/90 px-3 py-1 text-sm font-semibold backdrop-blur">{x.name}</span>
                </div>
              ))}
            </div>
          </section>

          {c.stats.length > 0 && (
            <section className="bg-navy relative overflow-hidden rounded-2xl px-6 py-10 sm:px-12">
              <dl className="relative flex flex-wrap justify-center gap-y-8 text-center">
                {c.stats.map((s, i) => (
                  <div key={i} className="w-1/2 px-2 lg:w-1/4">
                    <dt className="sr-only">{s.label}</dt>
                    <dd className="text-gold text-4xl font-bold sm:text-5xl">{s.value.replaceAll("{categories}", formatNumber(categories.length))}</dd>
                    <dd className="mt-2 text-sm text-white/80">{s.label}</dd>
                  </div>
                ))}
              </dl>
            </section>
          )}

          {c.values.length > 0 && (
            <section>
              <Heading title={c.valuesTitle} text={c.valuesSubtitle} />
              <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
                {c.values.map(({ icon, title, text }, i) => (
                  <div key={i} className="hover:shadow-soft rounded-2xl bg-white p-6 ring-1 ring-navy/8 transition hover:-translate-y-1">
                    <span className="bg-brand-gradient text-navy mb-4 grid h-12 w-12 place-items-center rounded-xl ring-1 ring-gold/30"><ContentIcon name={icon} className="h-6 w-6" /></span>
                    <h3 className="text-navy mb-2 text-lg font-semibold">{title}</h3>
                    <p className="text-sm leading-relaxed text-gray-600">{text}</p>
                  </div>
                ))}
              </div>
            </section>
          )}

          {categories.length > 0 && (
            <section>
              <Heading title={c.notesTitle} text={c.notesSubtitle} />
              <div className="grid gap-5 sm:grid-cols-2">
                {categories.map((x) => (
                  <Link key={x.id} href={`/category/${x.slug}`} className="group flex items-center gap-5 rounded-2xl bg-white p-4 ring-1 ring-navy/8 transition hover:ring-gold/40">
                    <span className="relative h-24 w-24 shrink-0 overflow-hidden rounded-xl">
                      <Image src={x.image} alt="" fill sizes="96px" className="object-cover transition duration-500 group-hover:scale-110" />
                    </span>
                    <span>
                      <span className="text-navy flex items-center gap-1.5 text-lg font-semibold">{x.name} <ArrowRight className="h-4 w-4 transition group-hover:translate-x-1" /></span>
                      {note.has(x.slug) && <span className="mt-1 block text-sm text-gray-600">{note.get(x.slug)}</span>}
                    </span>
                  </Link>
                ))}
              </div>
            </section>
          )}

          <section className="bg-brand-gradient flex flex-col items-center gap-5 rounded-2xl px-6 py-12 text-center ring-1 ring-gold/20">
            <div className="text-navy flex gap-3"><PackageCheck className="h-7 w-7" /><RotateCcw className="h-7 w-7" /></div>
            <h2 className="text-navy text-2xl font-bold sm:text-3xl">{c.ctaTitle}</h2>
            {c.ctaText && <p className="max-w-xl text-gray-600">{c.ctaText}</p>}
            <ButtonLink href={c.ctaHref} variant="cta" size="lg">{c.ctaButton} <ArrowRight className="h-5 w-5" /></ButtonLink>
          </section>
        </RevealStack>
      </Container>
    </>
  );
}
