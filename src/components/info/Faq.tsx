import { ChevronDown } from "lucide-react";

export function Faq({ items, title = "সাধারণ প্রশ্ন" }: { items: { q: string; a: string }[]; title?: string }) {
  return (
    <section>
      <h2 className="text-navy mb-5 text-2xl font-bold">{title}</h2>
      <div className="divide-y divide-navy/8 overflow-hidden rounded-2xl bg-white ring-1 ring-navy/8">
        {items.map(({ q, a }) => (
          <details key={q} className="group">
            <summary className="text-navy flex cursor-pointer list-none items-center justify-between gap-4 px-5 py-4 font-semibold transition hover:bg-cream/60 [&::-webkit-details-marker]:hidden">
              {q}
              <ChevronDown className="text-gold h-5 w-5 shrink-0 transition-transform group-open:rotate-180" />
            </summary>
            <p className="px-5 pb-5 leading-relaxed text-gray-600">{a}</p>
          </details>
        ))}
      </div>
    </section>
  );
}
