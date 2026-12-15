"use client";

import { Loader2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { DateRangePicker } from "@/components/ui/DateRangePicker";
import { Segmented } from "@/components/ui/Segmented";
import { addDays, dayOf, daysBetween } from "@/lib/utils/dates";

const QUICK = [{ value: "1", label: "আজ" }, { value: "7", label: "7 দিন" }, { value: "30", label: "30 দিন" }];

/** The days the dashboard covers: three quick choices, or any dates. */
export function PeriodPicker({ from, to }: { from: string; to: string }) {
  const router = useRouter();
  const [pending, start] = useTransition();
  const [pick, setPick] = useState({ from, to });
  const shown = pending ? pick : { from, to };
  const [today] = useState(() => dayOf(Date.now()));
  const go = (a: string, b: string) => {
    setPick({ from: a, to: b });
    start(() => router.push(`/admin?from=${a}&to=${b}`, { scroll: false }));
  };
  return (
    <div className="flex flex-wrap items-center gap-2">
      {pending && <Loader2 aria-label="আনা হচ্ছে" className="text-gold h-5 w-5 animate-spin" />}
      <Segmented label="সময়" value={shown.to === today ? String(daysBetween(shown.from, shown.to)) : ""} options={QUICK} onChange={(n) => go(addDays(today, 1 - Number(n)), today)} className="bg-white ring-1 ring-black/5" />
      <DateRangePicker label="তারিখ" from={shown.from} to={shown.to} onChange={go} clearable={false} align="right" />
    </div>
  );
}
