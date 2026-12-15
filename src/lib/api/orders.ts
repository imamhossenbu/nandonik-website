import { placeOrder, type PlaceOrderResult } from "@/lib/actions/orders";
import { uuid } from "@/lib/utils/uuid";
import { useOrdersStore } from "@/store/orders";
import type { CartItem, Order } from "@/types";

const LAST_ORDER_KEY = "nandonik-last-order";
const ATTEMPT_KEY = "nandonik-checkout";

/**
 * One key per set of order details. If a reply is lost and the customer tries again, the server
 * recognises the key and returns the order it already made.
 */
function attemptKey(signature: string): string {
  try {
    const saved = JSON.parse(sessionStorage.getItem(ATTEMPT_KEY) ?? "null");
    if (saved?.signature === signature) return saved.key;
  } catch {
    // Unreadable: start a new attempt.
  }
  const key = uuid();
  sessionStorage.setItem(ATTEMPT_KEY, JSON.stringify({ key, signature }));
  return key;
}

export interface NewOrder {
  customerName: string;
  phone: string;
  district: string;
  upazila: string;
  address: string;
  note?: string;
  items: CartItem[];
}

export async function createOrder({ items, ...details }: NewOrder): Promise<PlaceOrderResult> {
  const body = { ...details, items: items.map((i) => ({ productId: i.productId, variantId: i.variantId, qty: i.qty, seenPrice: i.price })) };
  const result = await placeOrder({ ...body, checkoutKey: attemptKey(JSON.stringify(body)) });
  if (result.ok) {
    sessionStorage.removeItem(ATTEMPT_KEY);
    sessionStorage.setItem(LAST_ORDER_KEY, JSON.stringify(result.order));
    useOrdersStore.getState().add(result.order);
  }
  return result;
}

export function getLastOrder(): Order | null {
  if (typeof sessionStorage === "undefined") return null;
  const raw = sessionStorage.getItem(LAST_ORDER_KEY);
  return raw ? (JSON.parse(raw) as Order) : null;
}
