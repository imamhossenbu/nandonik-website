import { STATUS_BADGE } from "@/components/orders/status";
import { cn } from "@/lib/utils/cn";
import type { OrderStatus } from "@/types";

export function StatusPill({ status }: { status: string }) {
  const b = STATUS_BADGE[status as OrderStatus];
  return <span className={cn("inline-block rounded-full px-2.5 py-0.5 text-xs font-semibold whitespace-nowrap ring-1", b.cls)}>{b.label}</span>;
}
