import { cartSubtotal } from "@/store/cart";
import { delay } from "@/lib/utils/delay";
import { getDeliveryCharge, getDeliveryZone } from "@/lib/utils/delivery";
import type { Order, OrderInput } from "@/types";

const LAST_ORDER_KEY = "nandonik-last-order";

/** Phase 1 mock: computes totals and keeps the order in sessionStorage. Phase 2 moves this into a Supabase function. */
export async function createOrder(input: OrderInput): Promise<Order> {
  await delay(600);
  if (input.items.length === 0) throw new Error("কার্ট খালি");
  const subtotal = cartSubtotal(input.items);
  const deliveryCharge = getDeliveryCharge(input.district);
  const order: Order = {
    ...input,
    id: crypto.randomUUID(),
    orderNumber: `NDK-${String(Math.floor(100000 + Math.random() * 900000))}`,
    deliveryZone: getDeliveryZone(input.district),
    deliveryCharge,
    subtotal,
    total: subtotal + deliveryCharge,
    status: "pending",
    createdAt: new Date().toISOString(),
  };
  sessionStorage.setItem(LAST_ORDER_KEY, JSON.stringify(order));
  return order;
}

export function getLastOrder(): Order | null {
  if (typeof sessionStorage === "undefined") return null;
  const raw = sessionStorage.getItem(LAST_ORDER_KEY);
  return raw ? (JSON.parse(raw) as Order) : null;
}
