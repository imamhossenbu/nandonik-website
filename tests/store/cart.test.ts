import { beforeEach, describe, expect, it } from "vitest";
import { cartCount, cartSubtotal, useCartStore } from "@/store/cart";
import type { CartItem } from "@/types";

const base: Omit<CartItem, "qty"> = {
  productId: "p1", variantId: "v1", slug: "p1", name: "আতর", variantLabel: "6ml",
  image: "/x.jpg", price: 600, stock: 3,
};

const items = () => useCartStore.getState().items;

describe("cart store", () => {
  beforeEach(() => useCartStore.setState({ items: [] }));

  it("merges the same product+variant", () => {
    useCartStore.getState().addItem(base, 1);
    useCartStore.getState().addItem(base, 2);
    expect(items()).toHaveLength(1);
    expect(items()[0].qty).toBe(3);
  });

  it("keeps different variants as separate lines", () => {
    useCartStore.getState().addItem(base);
    useCartStore.getState().addItem({ ...base, variantId: "v2", variantLabel: "3ml" });
    expect(items()).toHaveLength(2);
  });

  it("adds products without variants", () => {
    expect(useCartStore.getState().addItem({ ...base, variantId: null })).toEqual({ ok: true });
    expect(items()[0].variantId).toBeNull();
  });

  it("refuses out-of-stock items", () => {
    expect(useCartStore.getState().addItem({ ...base, stock: 0 })).toEqual({ ok: false, reason: "out_of_stock" });
    expect(items()).toHaveLength(0);
  });

  it("clamps to stock when adding beyond it", () => {
    useCartStore.getState().addItem(base, 2);
    expect(useCartStore.getState().addItem(base, 2)).toEqual({ ok: false, reason: "max_stock" });
    expect(items()[0].qty).toBe(3);
  });

  it("removes a line when qty is set to 0", () => {
    useCartStore.getState().addItem(base, 2);
    useCartStore.getState().updateQty("p1", "v1", 0);
    expect(items()).toHaveLength(0);
  });

  it("clamps updateQty above stock", () => {
    useCartStore.getState().addItem(base, 1);
    expect(useCartStore.getState().updateQty("p1", "v1", 5)).toEqual({ ok: false, reason: "max_stock" });
    expect(items()[0].qty).toBe(3);
  });

  it("removeItem and clear", () => {
    useCartStore.getState().addItem(base);
    useCartStore.getState().addItem({ ...base, variantId: "v2" });
    useCartStore.getState().removeItem("p1", "v1");
    expect(items().map((i) => i.variantId)).toEqual(["v2"]);
    useCartStore.getState().clear();
    expect(items()).toEqual([]);
  });

  it("computes count and subtotal", () => {
    useCartStore.getState().addItem(base, 2);
    useCartStore.getState().addItem({ ...base, productId: "p2", variantId: null, price: 350, stock: 9 }, 1);
    expect(cartCount(items())).toBe(3);
    expect(cartSubtotal(items())).toBe(1550);
  });
});
