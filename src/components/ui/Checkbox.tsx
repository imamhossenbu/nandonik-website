import { cn } from "@/lib/utils/cn";

/** A checkbox in the shop's own look. Put it inside a label. */
export function Checkbox({ className, ...props }: Omit<React.ComponentProps<"input">, "type">) {
  return (
    <span className={cn("relative inline-grid h-5 w-5 shrink-0", className)}>
      <input type="checkbox" {...props} className="peer absolute inset-0 z-[1] h-full w-full cursor-pointer appearance-none rounded-md disabled:cursor-not-allowed" />
      <span aria-hidden className="border-navy/25 peer-checked:bg-cta peer-checked:border-cta peer-focus-visible:ring-gold/30 peer-hover:border-navy/50 absolute inset-0 rounded-md border-2 bg-white transition-colors duration-200 peer-focus-visible:ring-4 peer-disabled:opacity-40" />
      <svg aria-hidden viewBox="0 0 20 20" className="pointer-events-none absolute inset-0 text-white [stroke-dasharray:16] [stroke-dashoffset:16] transition-[stroke-dashoffset] duration-200 peer-checked:[stroke-dashoffset:0]" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round">
        <path d="M5.5 10.5l3 3 6-7" />
      </svg>
    </span>
  );
}
