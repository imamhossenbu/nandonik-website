import Link from "next/link";
import { ChevronRight, Sparkles } from "lucide-react";
import { Container } from "@/components/ui/Container";

/** Shared header band for content pages: breadcrumb, eyebrow, title, intro. */
export function PageHero({ eyebrow, title, intro }: { eyebrow: string; title: string; intro: string }) {
  return (
    <section className="relative overflow-hidden border-b border-gold/15 bg-[linear-gradient(110deg,#faf6ea_0%,#faf6ea_45%,#d8e9f0_100%)]">
      <div aria-hidden className="pointer-events-none absolute -top-24 -right-24 h-72 w-72 rounded-full border border-gold/30" />
      <div aria-hidden className="pointer-events-none absolute -right-8 -bottom-32 h-72 w-72 rounded-full border border-gold/20" />
      <Sparkles aria-hidden className="animate-pulse text-gold/50 pointer-events-none absolute top-10 right-[18%] h-6 w-6" />
      <Container className="relative py-10 sm:py-14">
        <nav aria-label="ব্রেডক্রাম্ব" className="animate-rise mb-5 flex items-center gap-1 text-sm text-gray-500">
          <Link href="/" className="hover:text-navy">হোম</Link>
          <ChevronRight className="h-3.5 w-3.5" />
          <span className="text-navy">{title}</span>
        </nav>
        <span style={{ animationDelay: "80ms" }} className="animate-rise bg-navy text-gold-light inline-flex rounded-full px-3.5 py-1 text-xs font-semibold tracking-wide ring-2 ring-gold/50">
          {eyebrow}
        </span>
        <h1 style={{ animationDelay: "160ms" }} className="animate-rise text-navy mt-4 text-3xl font-bold sm:text-5xl">{title}</h1>
        <p style={{ animationDelay: "240ms" }} className="animate-rise mt-3 max-w-2xl text-base text-gray-600 sm:text-lg">{intro}</p>
      </Container>
    </section>
  );
}
