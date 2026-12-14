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
