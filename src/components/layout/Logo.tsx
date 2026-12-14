import Link from "next/link";
import { cn } from "@/lib/utils/cn";
import { LogoMark } from "./LogoMark";

export function Logo({ className, light = false }: { className?: string; light?: boolean }) {
  return (
    <Link
      href="/"
      aria-label="Nandonik হোম"
      className={cn("font-latin inline-flex items-center gap-2 text-2xl font-bold tracking-tight", light ? "text-white" : "text-navy", className)}
    >
      <LogoMark className={cn("h-9 w-auto", light ? "text-gold" : "text-navy")} />
      <span>
        Nandonik
        <span className="bg-gold ml-0.5 inline-block h-2 w-2 rounded-full" />
      </span>
    </Link>
  );
}
