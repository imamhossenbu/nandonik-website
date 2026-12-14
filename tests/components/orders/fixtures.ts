import type { Order, OrderStatus } from "@/types";

export function makeOrder(over: Partial<Order> & { status?: OrderStatus } = {}): Order {
  const createdAt = over.createdAt ?? "2026-12-10T10:00:00.000Z";
  const status = over.status ?? "pending";
  return {
    id: over.id ?? `id-${Math.random()}`,
    orderNumber: "NDK-123456",
    customerName: "রহিম উদ্দিন",
    phone: "01712345678",
    district: "ঢাকা",
    address: "বাড়ি 12, রোড 5, ধানমন্ডি",
    items: [{ productId: "p1", variantId: "v1", slug: "p1", name: "মিশক আম্বার আতর", variantLabel: "6ml", image: "/products/attar-rose.jpg", price: 650, stock: 5, qty: 2 }],
    deliveryZone: "inside_dhaka",
    deliveryCharge: 60,
    subtotal: 1300,
    total: 1360,
    statusHistory: [{ status: "pending", at: createdAt }],
    createdAt,
    ...over,
    status,
  };
}
