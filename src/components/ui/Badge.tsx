import { cn } from "@/lib/utils/cn";

type Tone = "gold" | "navy" | "muted" | "danger";

const tones: Record<Tone, string> = {
  gold: "bg-gradient-to-r from-gold to-[#e0bf6a] text-white",
  navy: "bg-navy text-white",
  muted: "bg-gray-100 text-gray-600",
  danger: "bg-rose-50 text-rose-600 ring-1 ring-rose-200",
};

export function Badge({ tone = "gold", className, ...props }: { tone?: Tone } & React.ComponentProps<"span">) {
  return (
    <span
      className={cn("inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold", tones[tone], className)}
      {...props}
    />
  );
}
