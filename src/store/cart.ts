"use client";

import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import type { ChangedLine } from "@/lib/validation/order";
import type { CartItem } from "@/types";

export type AddResult = { ok: true } | { ok: false; reason: "out_of_stock" | "max_stock" };

interface CartState {
  items: CartItem[];
  addItem: (item: Omit<CartItem, "qty">, qty?: number) => AddResult;
  updateQty: (productId: string, variantId: string | null, qty: number) => AddResult;
  removeItem: (productId: string, variantId: string | null) => void;
  /** Takes over the prices and stock the server reported. A line that cannot be bought keeps its quantity, with stock 0. */
  applyChanges: (lines: ChangedLine[]) => void;
  clear: () => void;
}

const sameLine = (a: Pick<CartItem, "productId" | "variantId">, productId: string, variantId: string | null) =>
  a.productId === productId && a.variantId === variantId;

export const cartCount = (items: CartItem[]): number => items.reduce((n, i) => n + i.qty, 0);
export const cartSubtotal = (items: CartItem[]): number => items.reduce((sum, i) => sum + i.price * i.qty, 0);

export const useCartStore = create<CartState>()(
  persist(
    (set, get) => ({
      items: [],

      addItem: (item, qty = 1) => {
        if (item.stock <= 0) return { ok: false, reason: "out_of_stock" };
        const existing = get().items.find((i) => sameLine(i, item.productId, item.variantId));
        const wanted = (existing?.qty ?? 0) + qty;
        const finalQty = Math.min(wanted, item.stock);
        set((s) => ({
          items: existing
            ? s.items.map((i) => (i === existing ? { ...i, ...item, qty: finalQty } : i))
            : [...s.items, { ...item, qty: finalQty }],
        }));
        return wanted > item.stock ? { ok: false, reason: "max_stock" } : { ok: true };
      },

      updateQty: (productId, variantId, qty) => {
        if (qty <= 0) {
          get().removeItem(productId, variantId);
          return { ok: true };
        }
        const line = get().items.find((i) => sameLine(i, productId, variantId));
        if (!line) return { ok: true };
        const finalQty = Math.min(qty, line.stock);
        set((s) => ({ items: s.items.map((i) => (i === line ? { ...i, qty: finalQty } : i)) }));
        return qty > line.stock ? { ok: false, reason: "max_stock" } : { ok: true };
      },

      removeItem: (productId, variantId) =>
        set((s) => ({ items: s.items.filter((i) => !sameLine(i, productId, variantId)) })),

      applyChanges: (lines) =>
        set((s) => ({
          items: s.items.map((i) => {
            const change = lines.find((l) => sameLine(i, l.productId, l.variantId));
            if (!change) return i;
            const stock = change.available ? (change.stock ?? 0) : 0;
            return { ...i, price: change.price ?? i.price, stock, qty: stock > 0 ? Math.min(i.qty, stock) : i.qty };
          }),
        })),

      clear: () => set({ items: [] }),
    }),
    { name: "nandonik-cart", storage: createJSONStorage(() => localStorage), partialize: (s) => ({ items: s.items }) },
  ),
);
