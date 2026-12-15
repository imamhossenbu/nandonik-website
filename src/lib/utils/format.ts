/**
 * Numbers are shown with English digits: Bangla digits (১, ৭ …) read poorly in the
 * body font at small sizes, and BD shoppers are used to "৳1,200" on large stores.
 */
export function formatNumber(n: number | string): string {
  return String(n);
}

/** Indian-style grouping: 120000 → "1,20,000". */
function groupIndian(amount: number): string {
  const int = Math.round(Math.abs(amount)).toString();
  const last3 = int.slice(-3);
  const rest = int.slice(0, -3);
  const grouped = rest ? `${rest.replace(/\B(?=(\d{2})+(?!\d))/g, ",")},${last3}` : last3;
  return amount < 0 ? `-${grouped}` : grouped;
}

export function formatPrice(amount: number): string {
  return `৳${groupIndian(amount)}`;
}

export function discountPercent(price: number, compareAt?: number): number | null {
  if (!compareAt || compareAt <= price) return null;
  return Math.round(((compareAt - price) / compareAt) * 100);
}

export const BN_MONTHS = ["জানুয়ারি", "ফেব্রুয়ারি", "মার্চ", "এপ্রিল", "মে", "জুন", "জুলাই", "আগস্ট", "সেপ্টেম্বর", "অক্টোবর", "নভেম্বর", "ডিসেম্বর"];

/** "10 ডিসেম্বর 2026" (optionally ", 4:05 PM") in Dhaka time. */
export function formatDate(iso: string, withTime = false): string {
  const parts = Object.fromEntries(
    new Intl.DateTimeFormat("en-US", {
      timeZone: "Asia/Dhaka",
      year: "numeric",
      month: "numeric",
      day: "numeric",
      hour: "numeric",
      minute: "2-digit",
      hour12: true,
    })
      .formatToParts(new Date(iso))
      .map((p) => [p.type, p.value]),
  );
  const date = `${parts.day} ${BN_MONTHS[Number(parts.month) - 1]} ${parts.year}`;
  return withTime ? `${date}, ${parts.hour}:${parts.minute} ${parts.dayPeriod}` : date;
}
