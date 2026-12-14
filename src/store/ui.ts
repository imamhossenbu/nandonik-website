"use client";

import { create } from "zustand";

interface UiState {
  cartOpen: boolean;
  menuOpen: boolean;
  openMenu: () => void;
  closeMenu: () => void;
  openCart: () => void;
  closeCart: () => void;
  /** True while a shop filter/sort navigation is in flight. */
  shopPending: boolean;
  setShopPending: (v: boolean) => void;
}

export const useUiStore = create<UiState>()((set) => ({
  cartOpen: false,
  menuOpen: false,
  openMenu: () => set({ menuOpen: true }),
  closeMenu: () => set({ menuOpen: false }),
  openCart: () => set({ cartOpen: true }),
  closeCart: () => set({ cartOpen: false }),
  shopPending: false,
  setShopPending: (v) => set({ shopPending: v }),
}));
