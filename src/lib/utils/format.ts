const BANGLA_DIGITS = ["০", "১", "২", "৩", "৪", "৫", "৬", "৭", "৮", "৯"];

export function toBanglaDigits(n: number | string): string {
  return String(n).replace(/\d/g, (d) => BANGLA_DIGITS[Number(d)]);
}

/** Western digits → grouped Indian-style ("1,20,000") → Bangla digits. */
function groupIndian(amount: number): string {
  const [int] = Math.round(Math.abs(amount)).toString().split(".");
  const last3 = int.slice(-3);
  const rest = int.slice(0, -3);
  const grouped = rest ? `${rest.replace(/\B(?=(\d{2})+(?!\d))/g, ",")},${last3}` : last3;
  return amount < 0 ? `-${grouped}` : grouped;
}

export function formatPrice(amount: number): string {
  return `৳${toBanglaDigits(groupIndian(amount))}`;
}

export function discountPercent(price: number, compareAt?: number): number | null {
  if (!compareAt || compareAt <= price) return null;
  return Math.round(((compareAt - price) / compareAt) * 100);
}
