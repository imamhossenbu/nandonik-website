import { Check, ClipboardList, PackageCheck, ShoppingCart } from "lucide-react";
import { cn } from "@/lib/utils/cn";

const STEPS = [
  { label: "কার্ট", icon: ShoppingCart },
  { label: "তথ্য দিন", icon: ClipboardList },
  { label: "অর্ডার সম্পন্ন", icon: PackageCheck },
];

/** Progress indicator: `current` is the 0-based active step. */
export function CheckoutSteps({ current }: { current: number }) {
  return (
    <ol aria-label="চেকআউটের ধাপ" className="flex items-center gap-2 sm:gap-3">
      {STEPS.map(({ label, icon: Icon }, i) => {
        const done = i < current;
        const active = i === current;
        return (
          <li key={label} aria-current={active ? "step" : undefined} className="flex items-center gap-2 sm:gap-3">
            <span
              className={cn(
                "flex items-center gap-2 rounded-full py-1.5 pr-3.5 pl-1.5 text-sm font-semibold transition-colors",
                active ? "bg-navy text-white shadow-sm" : done ? "bg-emerald-50 text-emerald-700" : "bg-white text-gray-400 ring-1 ring-navy/10",
              )}
            >
              <span className={cn("grid h-7 w-7 place-items-center rounded-full", active ? "bg-gold text-white" : done ? "bg-emerald-600 text-white" : "bg-gray-100")}>
                {done ? <Check className="h-4 w-4" strokeWidth={3} /> : <Icon className="h-4 w-4" />}
              </span>
              <span className={cn(!active && "hidden sm:inline")}>{label}</span>
            </span>
            {i < STEPS.length - 1 && <span className={cn("h-0.5 w-5 rounded-full sm:w-10", done ? "bg-emerald-500" : "bg-navy/10")} />}
          </li>
        );
      })}
    </ol>
  );
}
