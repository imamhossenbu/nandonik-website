"use client";

import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";

export interface Profile {
  name: string;
  phone: string;
  /** Older versions kept one address here; it is imported into the address book once. */
  district?: string;
  upazila?: string;
  address?: string;
}

interface ProfileState {
  profile: Profile | null;
  save: (p: Profile) => void;
  clear: () => void;
}

/** Phase 1: the customer's name and phone on this device. Addresses live in the address book. Phase 2 stores them on the account. */
export const useProfileStore = create<ProfileState>()(
  persist(
    (set) => ({
      profile: null,
      save: (profile) => set({ profile }),
      clear: () => set({ profile: null }),
    }),
    { name: "nandonik-profile", storage: createJSONStorage(() => localStorage), partialize: (s) => ({ profile: s.profile }) },
  ),
);
