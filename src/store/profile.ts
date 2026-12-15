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
  avatar: string | null;
  /** The account whose data is on this device; null while it belongs to a guest. */
  ownerId: string | null;
  save: (p: Profile) => void;
  setAvatar: (a: string | null) => void;
}

/** The customer's details: a copy of the account for members, kept only on this device for guests. Addresses live in the address book. */
export const useProfileStore = create<ProfileState>()(
  persist(
    (set) => ({
      profile: null,
      avatar: null,
      ownerId: null,
      save: (profile) => set({ profile }),
      setAvatar: (avatar) => set({ avatar }),
    }),
    { name: "nandonik-profile", storage: createJSONStorage(() => localStorage), partialize: (s) => ({ profile: s.profile, avatar: s.avatar, ownerId: s.ownerId }) },
  ),
);
