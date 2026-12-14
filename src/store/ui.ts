"use client";

import { create } from "zustand";

interface UiState {
  cartOpen: boolean;
  openCart: () => void;
  closeCart: () => void;
  /** True while a shop filter/sort navigation is in flight. */
  shopPending: boolean;
  setShopPending: (v: boolean) => void;
}

export const useUiStore = create<UiState>()((set) => ({
  cartOpen: false,
  openCart: () => set({ cartOpen: true }),
  closeCart: () => set({ cartOpen: false }),
  shopPending: false,
  setShopPending: (v) => set({ shopPending: v }),
}));
