import Link from "next/link";
import { cn } from "@/lib/utils/cn";
import { LogoMark, Wordmark } from "./LogoMark";

export function Logo({ className, light = false }: { className?: string; light?: boolean }) {
  return (
    <Link href="/" aria-label="নান্দনিক — হোম" className={cn("inline-flex items-center gap-2.5", light ? "text-white" : "text-brand", className)}>
      <LogoMark className={cn("h-10 w-auto", light ? "text-white" : "text-brand")} />
      <Wordmark className="mt-1 h-8 w-auto sm:h-9" />
    </Link>
  );
}
