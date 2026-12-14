import Link from "next/link";
import { cn } from "@/lib/utils/cn";

export function Logo({ className, light = false }: { className?: string; light?: boolean }) {
  return (
    <Link href="/" aria-label="Nandonik হোম" className={cn("font-latin inline-flex items-baseline text-2xl font-bold tracking-tight", light ? "text-white" : "text-navy", className)}>
      Nandonik
      <span className="bg-gold ml-0.5 inline-block h-2 w-2 rounded-full" />
    </Link>
  );
}
