import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("@/lib/utils/delay", () => ({ delay: () => Promise.resolve() }));

import { createOrder, getLastOrder, getMyOrders, trackOrder } from "@/lib/api/orders";
import { useOrdersStore } from "@/store/orders";
import type { CartItem } from "@/types";

const item = (price: number, qty: number, id: string): CartItem => ({ productId: id, variantId: null, slug: id, name: id, image: "/x.jpg", price, stock: 10, qty });
const input = { customerName: "রহিম", phone: "01712345678", district: "ঢাকা", address: "ধানমন্ডি ঢাকা ১২০৫", items: [item(600, 2, "a"), item(350, 1, "b")] };

describe("createOrder", () => {
  beforeEach(() => {
    sessionStorage.clear();
    useOrdersStore.setState({ orders: [] });
  });

  it("totals inside Dhaka", async () => {
    const o = await createOrder(input);
    expect(o).toMatchObject({ subtotal: 1550, deliveryCharge: 60, total: 1610, deliveryZone: "inside_dhaka", status: "pending" });
    expect(o.orderNumber).toMatch(/^NDK-\d{6}$/);
  });

  it("charges 120 outside Dhaka", async () => {
    const o = await createOrder({ ...input, district: "রাজশাহী" });
    expect(o.deliveryCharge).toBe(120);
    expect(o.total).toBe(1670);
  });

  it("refuses an empty order", async () => {
    await expect(createOrder({ ...input, items: [] })).rejects.toThrow();
  });

  it("remembers the last order for the success page", async () => {
    const o = await createOrder(input);
    expect(getLastOrder()?.orderNumber).toBe(o.orderNumber);
  });
});

describe("order history and tracking", () => {
  beforeEach(() => useOrdersStore.setState({ orders: [] }));

  it("starts every order as received, with a timestamped history", async () => {
    const o = await createOrder(input);
    expect(o.statusHistory).toEqual([{ status: "pending", at: o.createdAt }]);
  });

  it("keeps placed orders on this device, newest first", async () => {
    const a = await createOrder(input);
    const b = await createOrder({ ...input, district: "খুলনা" });
    const mine = await getMyOrders();
    expect(mine.map((o) => o.orderNumber)).toEqual([b.orderNumber, a.orderNumber]);
  });

  it("finds an order by number and phone, forgiving case, spaces and Bangla digits", async () => {
    const o = await createOrder(input);
    const found = await trackOrder(` ${o.orderNumber.toLowerCase()} `, "+880 1712-345678");
    expect(found?.id).toBe(o.id);
    const bn = o.orderNumber.replace(/\d/g, (d) => "০১২৩৪৫৬৭৮৯"[Number(d)]);
    expect((await trackOrder(bn, "01712345678"))?.id).toBe(o.id);
  });

  it("does not reveal an order to the wrong phone number", async () => {
    const o = await createOrder(input);
    expect(await trackOrder(o.orderNumber, "01999999999")).toBeNull();
    expect(await trackOrder("NDK-000000", "01712345678")).toBeNull();
  });
});
