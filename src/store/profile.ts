"use client";

import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";

export interface Profile {
  name: string;
  phone: string;
  email?: string;
  gender?: "" | "male" | "female" | "other";
  /** yyyy-mm-dd */
  birthDate?: string;
  /** Older versions kept one address here; it is imported into the address book once. */
  district?: string;
  upazila?: string;
  address?: string;
}

interface ProfileState {
  profile: Profile | null;
  /** Small square photo as a data URL (phase 2 uploads it to storage). */
  avatar: string | null;
  save: (p: Profile) => void;
  setAvatar: (a: string | null) => void;
  clear: () => void;
}

/** Phase 1: the customer's name and phone on this device. Addresses live in the address book. Phase 2 stores them on the account. */
export const useProfileStore = create<ProfileState>()(
  persist(
    (set) => ({
      profile: null,
      avatar: null,
      save: (profile) => set({ profile }),
      setAvatar: (avatar) => set({ avatar }),
      clear: () => set({ profile: null, avatar: null }),
    }),
    { name: "nandonik-profile", storage: createJSONStorage(() => localStorage), partialize: (s) => ({ profile: s.profile, avatar: s.avatar }) },
  ),
);
