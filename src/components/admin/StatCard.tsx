import Link from "next/link";
import { TrendingDown, TrendingUp } from "lucide-react";
import { cn } from "@/lib/utils/cn";
import { panel } from "./AdminPage";

interface Props {
  label: string;
  value: string;
  icon: React.ComponentType<{ className?: string; strokeWidth?: number }>;
  /** With both, the change from the previous period is shown. */
  now?: number;
  before?: number;
  note?: string;
  href?: string;
  /** Draws attention: something here waits for the owner. */
  alert?: boolean;
}

export function StatCard({ label, value, icon: Icon, now, before, note, href, alert }: Props) {
  const change = now !== undefined && before ? Math.round(((now - before) / before) * 100) : null;
  const body = (
    <>
      <div className="flex items-center justify-between gap-2">
        <p className="text-muted text-sm">{label}</p>
        <Icon className={cn("h-5 w-5", alert ? "text-gold" : "text-muted/60")} strokeWidth={1.8} />
      </div>
      <p className="text-ink mt-1.5 truncate text-2xl font-bold sm:text-[28px]">{value}</p>
      <p className="text-muted mt-1 flex min-h-4 items-center gap-1 text-xs">
        {change !== null && change !== 0 && (change > 0 ? <TrendingUp className="h-3.5 w-3.5 text-emerald-600" /> : <TrendingDown className="h-3.5 w-3.5 text-rose-600" />)}
        {change === null ? note : change === 0 ? "আগের সময়ের সমান" : `আগের চেয়ে ${Math.abs(change)}% ${change > 0 ? "বেশি" : "কম"}`}
      </p>
    </>
  );
  const cls = cn(panel, "block p-4 sm:p-5");
  return href ? <Link href={href} className={cn(cls, "transition hover:ring-black/20")}>{body}</Link> : <div className={cls}>{body}</div>;
}
