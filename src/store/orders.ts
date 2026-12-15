"use client";

import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import type { Order } from "@/types";

const MAX_ORDERS = 50;

interface OrdersState {
  orders: Order[];
  add: (order: Order) => void;
}

/** A guest's orders from this device, or a copy of the signed-in customer's orders. */
export const useOrdersStore = create<OrdersState>()(
  persist(
    (set) => ({
      orders: [],
      add: (order) => set((s) => ({ orders: [order, ...s.orders.filter((o) => o.id !== order.id)].slice(0, MAX_ORDERS) })),
    }),
    { name: "nandonik-orders", storage: createJSONStorage(() => localStorage), partialize: (s) => ({ orders: s.orders }) },
  ),
);
