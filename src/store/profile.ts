"use client";

import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";

export interface Profile {
  name: string;
  phone: string;
  district: string;
  upazila: string;
  address: string;
}

interface ProfileState {
  profile: Profile | null;
  save: (p: Profile) => void;
  clear: () => void;
}

/** Phase 1: the customer's details on this device, used to pre-fill checkout. Phase 2 stores them on the account. */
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
