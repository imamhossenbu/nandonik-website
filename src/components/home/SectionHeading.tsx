import Link from "next/link";
import { ChevronRight } from "lucide-react";

export function SectionHeading({ title, subtitle, href }: { title: string; subtitle?: string; href?: string }) {
  return (
    <div className="mb-5 flex items-end justify-between gap-4 sm:mb-7">
      <div>
        <h2 className="text-ink text-[28px] leading-tight font-semibold tracking-tight sm:text-[40px]">{title}</h2>
        {subtitle && <p className="text-muted mt-1 text-base sm:text-lg">{subtitle}</p>}
      </div>
      {href && (
        <Link href={href} className="text-cta flex shrink-0 items-center gap-0.5 text-[15px] hover:underline underline-offset-4">
          সব দেখুন <ChevronRight className="h-4 w-4" />
        </Link>
      )}
    </div>
  );
}
