"use client";

import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import type { Order } from "@/types";

const MAX_ORDERS = 50;

interface OrdersState {
  orders: Order[];
  add: (order: Order) => void;
}

/** Phase 1: orders placed on this device. Phase 2 reads them from Supabase for the signed-in customer. */
export const useOrdersStore = create<OrdersState>()(
  persist(
    (set) => ({
      orders: [],
      add: (order) => set((s) => ({ orders: [order, ...s.orders.filter((o) => o.id !== order.id)].slice(0, MAX_ORDERS) })),
    }),
    { name: "nandonik-orders", storage: createJSONStorage(() => localStorage), partialize: (s) => ({ orders: s.orders }) },
  ),
);
