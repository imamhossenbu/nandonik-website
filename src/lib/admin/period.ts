import { addDays, dayOf, daysBetween } from "@/lib/utils/dates";
import type { SeriesPoint } from "./stats";

const LONGEST = 366;
const real = (s: string | undefined): s is string => !!s && /^\d{4}-\d{2}-\d{2}$/.test(s) && !Number.isNaN(Date.parse(s));

export interface Period {
  from: string;
  to: string;
  days: number;
  /** The moment the period ends: now, or the end of its last day. */
  until: string;
}

/** The days the dashboard covers, in Dhaka: the last seven unless two sensible dates are given. */
export function toPeriod({ from, to }: { from?: string; to?: string }, now: number): Period {
  const today = dayOf(now);
  let [a, b] = [addDays(today, -6), today];
  if (real(from) && real(to) && from <= to && from <= today) {
    b = to > today ? today : to;
    a = daysBetween(from, b) > LONGEST ? addDays(b, 1 - LONGEST) : from;
  }
  return { from: a, to: b, days: daysBetween(a, b), until: new Date(b === today ? now : Date.parse(`${b}T23:59:59.999+06:00`)).toISOString() };
}

/** Seven days to a bar, for periods too long to show day by day. */
export function byWeek(series: SeriesPoint[]): SeriesPoint[] {
  const weeks: SeriesPoint[] = [];
  for (let i = 0; i < series.length; i += 7) {
    const part = series.slice(i, i + 7);
    weeks.push({ key: part[0].key, end: part.at(-1)!.key, total: part.reduce((n, s) => n + s.total, 0), orders: part.reduce((n, s) => n + s.orders, 0) });
  }
  return weeks;
}
