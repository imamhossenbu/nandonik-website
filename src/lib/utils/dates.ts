import { BN_MONTHS } from "./format";

/** Calendar days as "2026-12-15": the same day everywhere, whatever the device's clock says. */

const HOUR = 3600_000;
const DAY = 24 * HOUR;
const at = (day: string) => Date.parse(`${day}T00:00:00Z`);
const key = (ms: number) => new Date(ms).toISOString().slice(0, 10);
const parts = (day: string) => day.split("-").map(Number) as [number, number, number];

export const dayOf = (ms: number) => key(ms + 6 * HOUR);
export const addDays = (day: string, n: number) => key(at(day) + n * DAY);
export const daysBetween = (from: string, to: string) => Math.round((at(to) - at(from)) / DAY) + 1;
export const monthStart = (day: string) => `${day.slice(0, 7)}-01`;

export function addMonths(day: string, n: number): string {
  const [y, m, d] = parts(day);
  const last = new Date(Date.UTC(y, m - 1 + n + 1, 0)).getUTCDate();
  return key(Date.UTC(y, m - 1 + n, Math.min(d, last)));
}

export const WEEKDAYS = ["শনি", "রবি", "সোম", "মঙ্গল", "বুধ", "বৃহ", "শুক্র"];

/** Six weeks around a month; weeks start on Saturday. */
export function monthGrid(day: string): string[] {
  const first = monthStart(day);
  const lead = (new Date(at(first)).getUTCDay() + 1) % 7;
  return Array.from({ length: 42 }, (_, i) => addDays(first, i - lead));
}

export const monthLabel = (day: string) => `${BN_MONTHS[parts(day)[1] - 1]} ${parts(day)[0]}`;
export const dayLabel = (day: string) => `${parts(day)[2]} ${monthLabel(day)}`;

export function rangeLabel(from: string, to: string): string {
  if (!from && !to) return "";
  if (!to) return `${dayLabel(from)} থেকে`;
  if (!from) return `${dayLabel(to)} পর্যন্ত`;
  if (from === to) return dayLabel(from);
  const [a, b] = [parts(from), parts(to)];
  if (a[0] !== b[0]) return `${dayLabel(from)} – ${dayLabel(to)}`;
  if (a[1] !== b[1]) return `${a[2]} ${BN_MONTHS[a[1] - 1]} – ${dayLabel(to)}`;
  return `${a[2]} – ${dayLabel(to)}`;
}
