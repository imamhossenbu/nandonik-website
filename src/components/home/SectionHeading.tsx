import Link from "next/link";
import { ArrowRight } from "lucide-react";

export function SectionHeading({ title, subtitle, href }: { title: string; subtitle?: string; href?: string }) {
  return (
    <div className="mb-5 flex items-end justify-between gap-4 sm:mb-7">
      <div>
        <h2 className="text-navy text-2xl font-bold sm:text-3xl">{title}</h2>
        {subtitle && <p className="mt-1 text-sm text-gray-500 sm:text-base">{subtitle}</p>}
        <span className="bg-gold mt-2 block h-1 w-12 rounded-full" />
      </div>
      {href && (
        <Link href={href} className="text-navy flex shrink-0 items-center gap-1 text-sm font-semibold hover:text-gold">
          সব দেখুন <ArrowRight className="h-4 w-4" />
        </Link>
      )}
    </div>
  );
}
