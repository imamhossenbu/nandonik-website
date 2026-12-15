import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { cn } from "@/lib/utils/cn";

/** The visible way into a row. */
export function DetailsLink({ href, className }: { href: string; className?: string }) {
  return <Link href={href} className={cn("text-cta ring-cta/30 hover:bg-cta group/go inline-flex items-center gap-1 rounded-lg px-3 py-1.5 text-xs font-semibold whitespace-nowrap ring-1 transition hover:text-white", className)}>বিস্তারিত <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover/go:translate-x-0.5" /></Link>;
}
