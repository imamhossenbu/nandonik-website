import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { Container } from "@/components/ui/Container";

/** Shared header band for content pages: breadcrumb, eyebrow, title, intro. */
export function PageHero({ eyebrow, title, intro }: { eyebrow: string; title: string; intro: string }) {
  return (
    <section className="bg-surface">
      <Container className="relative py-10 sm:py-14">
        <nav aria-label="ব্রেডক্রাম্ব" className="animate-rise mb-5 flex items-center gap-1 text-sm text-gray-500">
          <Link href="/" className="hover:text-navy">হোম</Link>
          <ChevronRight className="h-3.5 w-3.5" />
          <span className="text-navy">{title}</span>
        </nav>
        <span style={{ animationDelay: "80ms" }} className="animate-rise font-latin block text-xs font-semibold tracking-[0.14em] text-gold">
          {eyebrow}
        </span>
        <h1 style={{ animationDelay: "160ms" }} className="animate-rise text-ink mt-2 text-4xl font-semibold tracking-tight sm:text-6xl">{title}</h1>
        <p style={{ animationDelay: "240ms" }} className="animate-rise text-muted mt-4 max-w-2xl text-lg sm:text-xl">{intro}</p>
      </Container>
    </section>
  );
}
