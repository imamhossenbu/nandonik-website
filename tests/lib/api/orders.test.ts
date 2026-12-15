import { beforeEach, describe, expect, it, vi } from "vitest";
import { makeOrder } from "../../components/orders/fixtures";

const h = vi.hoisted(() => ({ placeOrder: vi.fn() }));
vi.mock("@/lib/actions/orders", () => h);

import { createOrder, getLastOrder } from "@/lib/api/orders";
import { useOrdersStore } from "@/store/orders";
import type { CartItem } from "@/types";

const item = (over: Partial<CartItem> = {}): CartItem => ({ productId: "a", variantId: null, slug: "a", name: "a", image: "/x.jpg", price: 600, stock: 10, qty: 2, ...over });
const input = { customerName: "রহিম", phone: "01712345678", district: "ঢাকা", upazila: "ধানমন্ডি", address: "ধানমন্ডি ঢাকা ১২০৫", items: [item()] };
const keyOf = (n: number) => h.placeOrder.mock.calls[n][0].checkoutKey;

beforeEach(() => {
  vi.resetAllMocks();
  sessionStorage.clear();
  useOrdersStore.setState({ orders: [] });
});

describe("createOrder", () => {
  it("sends the price the customer saw and keeps the order on this device", async () => {
    h.placeOrder.mockResolvedValue({ ok: true, order: makeOrder({ id: "x" }) });
    await createOrder(input);
    expect(h.placeOrder.mock.calls[0][0].items).toEqual([{ productId: "a", variantId: null, qty: 2, seenPrice: 600 }]);
    expect(getLastOrder()?.id).toBe("x");
    expect(useOrdersStore.getState().orders.map((o) => o.id)).toEqual(["x"]);
  });

  it("retries a failed attempt under the same key, so it cannot become two orders", async () => {
    h.placeOrder.mockRejectedValueOnce(new Error("network")).mockResolvedValue({ ok: true, order: makeOrder() });
    await expect(createOrder(input)).rejects.toThrow();
    await createOrder(input);
    expect(keyOf(1)).toBe(keyOf(0));
    await createOrder(input);
    expect(keyOf(2)).not.toBe(keyOf(0));
  });

  it("uses a new key when the order itself changed", async () => {
    h.placeOrder.mockResolvedValue({ ok: false, reason: "error", error: "x" });
    await createOrder(input);
    await createOrder({ ...input, items: [item({ qty: 3 })] });
    expect(keyOf(1)).not.toBe(keyOf(0));
  });
});
