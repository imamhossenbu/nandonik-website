import Link from "next/link";
import { cn } from "@/lib/utils/cn";

type Variant = "cta" | "navy" | "outline" | "ghost" | "danger";
type Size = "sm" | "md" | "lg";

const variants: Record<Variant, string> = {
  cta: "bg-cta text-white hover:bg-cta-hover",
  navy: "bg-ink text-white hover:bg-black",
  outline: "border border-cta text-cta bg-transparent hover:bg-cta hover:text-white",
  danger: "bg-rose-600 text-white hover:bg-rose-700",
  ghost: "text-cta hover:underline underline-offset-4",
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
    "inline-flex items-center justify-center gap-2 rounded-xl font-medium transition duration-200 active:scale-[.98] disabled:pointer-events-none disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cta focus-visible:ring-offset-2",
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
