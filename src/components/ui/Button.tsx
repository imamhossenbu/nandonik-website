import Link from "next/link";
import { cn } from "@/lib/utils/cn";

type Variant = "cta" | "navy" | "outline" | "ghost";
type Size = "sm" | "md" | "lg";

const variants: Record<Variant, string> = {
  cta: "bg-cta-gradient text-navy-dark shadow-[0_4px_10px_-6px_rgba(245,158,11,0.45)] hover:brightness-105 ring-1 ring-amber-300/60",
  navy: "bg-navy text-white hover:bg-navy-dark shadow-sm",
  outline: "border border-navy/20 bg-white text-navy hover:border-navy/40 hover:bg-sky/40",
  ghost: "text-navy hover:bg-sky/50",
};

const sizes: Record<Size, string> = {
  sm: "h-9 px-3 text-sm",
  md: "h-11 px-5 text-[15px]",
  lg: "h-13 px-7 text-base",
};

interface CommonProps {
  variant?: Variant;
  size?: Size;
  className?: string;
  children: React.ReactNode;
}

export function buttonClasses({ variant = "navy", size = "md", className }: Omit<CommonProps, "children">) {
  return cn(
    "inline-flex items-center justify-center gap-2 rounded-full font-semibold transition-all duration-200 active:scale-[0.98] disabled:pointer-events-none disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold focus-visible:ring-offset-2",
    variants[variant],
    sizes[size],
    className,
  );
}

export function Button({ variant, size, className, ...props }: CommonProps & React.ComponentProps<"button">) {
  return <button className={buttonClasses({ variant, size, className })} {...props} />;
}

export function ButtonLink({ variant, size, className, ...props }: CommonProps & React.ComponentProps<typeof Link>) {
  return <Link className={buttonClasses({ variant, size, className })} {...props} />;
}
