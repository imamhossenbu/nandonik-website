"use client";

import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";

interface WishlistState {
  ids: string[];
  toggle: (productId: string) => boolean;
  has: (productId: string) => boolean;
}

export const useWishlistStore = create<WishlistState>()(
  persist(
    (set, get) => ({
      ids: [],
      toggle: (productId) => {
        const added = !get().ids.includes(productId);
        set((s) => ({ ids: added ? [...s.ids, productId] : s.ids.filter((id) => id !== productId) }));
        return added;
      },
      has: (productId) => get().ids.includes(productId),
    }),
    { name: "nandonik-wishlist", storage: createJSONStorage(() => localStorage), partialize: (s) => ({ ids: s.ids }) },
  ),
);
