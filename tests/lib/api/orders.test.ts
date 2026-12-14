import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("@/lib/utils/delay", () => ({ delay: () => Promise.resolve() }));

import { createOrder, getLastOrder } from "@/lib/api/orders";
import type { CartItem } from "@/types";

const item = (price: number, qty: number, id: string): CartItem => ({ productId: id, variantId: null, slug: id, name: id, image: "/x.jpg", price, stock: 10, qty });
const input = { customerName: "রহিম", phone: "01712345678", district: "ঢাকা", address: "ধানমন্ডি ঢাকা ১২০৫", items: [item(600, 2, "a"), item(350, 1, "b")] };

describe("createOrder", () => {
  beforeEach(() => sessionStorage.clear());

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
