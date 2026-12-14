import { cartSubtotal } from "@/store/cart";
import { useOrdersStore } from "@/store/orders";
import { delay } from "@/lib/utils/delay";
import { getDeliveryCharge, getDeliveryZone } from "@/lib/utils/delivery";
import { normalizePhone } from "@/lib/utils/phone";
import type { Order, OrderInput } from "@/types";

const LAST_ORDER_KEY = "nandonik-last-order";

/** Phase 1 mock: computes totals and keeps the order on this device. Phase 2 moves this into a Supabase function. */
export async function createOrder(input: OrderInput): Promise<Order> {
  await delay(600);
  if (input.items.length === 0) throw new Error("কার্ট খালি");
  const subtotal = cartSubtotal(input.items);
  const deliveryCharge = getDeliveryCharge(input.district);
  const createdAt = new Date().toISOString();
  const order: Order = {
    ...input,
    id: crypto.randomUUID(),
    orderNumber: `NDK-${String(Math.floor(100000 + Math.random() * 900000))}`,
    deliveryZone: getDeliveryZone(input.district),
    deliveryCharge,
    subtotal,
    total: subtotal + deliveryCharge,
    status: "pending",
    statusHistory: [{ status: "pending", at: createdAt }],
    createdAt,
  };
  sessionStorage.setItem(LAST_ORDER_KEY, JSON.stringify(order));
  useOrdersStore.getState().add(order);
  return order;
}

export function getLastOrder(): Order | null {
  if (typeof sessionStorage === "undefined") return null;
  const raw = sessionStorage.getItem(LAST_ORDER_KEY);
  return raw ? (JSON.parse(raw) as Order) : null;
}

/** Orders placed from this device, newest first. */
export async function getMyOrders(): Promise<Order[]> {
  await delay(400);
  return [...useOrdersStore.getState().orders].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

const normalizeOrderNumber = (raw: string) =>
  raw
    .replace(/[০-৯]/g, (d) => String(d.charCodeAt(0) - 0x09e6))
    .replace(/\s+/g, "")
    .toUpperCase();

/** Looks an order up by its number; the phone must match so numbers alone don't expose customer details. */
export async function trackOrder(orderNumber: string, phone: string): Promise<Order | null> {
  await delay(500);
  const num = normalizeOrderNumber(orderNumber);
  const tel = normalizePhone(phone);
  return useOrdersStore.getState().orders.find((o) => o.orderNumber === num && normalizePhone(o.phone) === tel) ?? null;
}
