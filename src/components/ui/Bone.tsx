import { cn } from "@/lib/utils/cn";

/** One grey shape of a page that is still loading: give it the size of what comes in its place. */
export const Bone = ({ className }: { className?: string }) => <span aria-hidden className={cn("bone block h-3 rounded-md", className)} />;

/** A bone as a line of text. The box is as high as real text of that size (`className`), so nothing moves when the text comes. */
export const Line = ({ w = "w-24", className }: { /** Width, and height when not a thin line. */ w?: string; className?: string }) => <span aria-hidden className={cn("bone-line text-sm", className)}><Bone className={w} /></span>;

/** Around a page or part that is loading. */
export function Loading({ className, children }: { className?: string; children: React.ReactNode }) {
  return <div role="status" aria-busy="true" className={className}><span className="sr-only">লোড হচ্ছে</span>{children}</div>;
}

const WIDTHS = ["w-32", "w-40", "w-28", "w-36", "w-44"];
/** Names are never all equally long. */
export const uneven = (i: number) => WIDTHS[i % WIDTHS.length];
export const times = (n: number) => Array.from({ length: n }, (_, i) => i);
