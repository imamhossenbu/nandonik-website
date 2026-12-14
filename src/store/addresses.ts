"use client";

import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import { useOrdersStore } from "./orders";
import { useProfileStore } from "./profile";

export const ADDRESS_LABELS = ["বাসা", "অফিস", "অন্যান্য"] as const;

export interface AddressInput {
  /** বাসা / অফিস / অন্যান্য */
  label: string;
  /** Who receives the parcel. */
  name: string;
  phone: string;
  district: string;
  upazila: string;
  address: string;
}

export interface SavedAddress extends AddressInput {
  id: string;
}

interface AddressState {
  addresses: SavedAddress[];
  defaultId: string | null;
  /** Old profile and order addresses have been imported. */
  seeded: boolean;
  add: (a: AddressInput, opts?: { makeDefault?: boolean }) => string;
  update: (id: string, a: AddressInput) => void;
  remove: (id: string) => void;
  setDefault: (id: string) => void;
  /** Add an address used for an order unless it is already saved. Returns its id. */
  remember: (a: AddressInput) => string;
}

const newId = () => `addr-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
const clean = (a: AddressInput): AddressInput => ({ ...a, label: a.label || "বাসা", name: a.name.trim(), address: a.address.trim() });
const sameAddress = (a: Pick<AddressInput, "district" | "upazila" | "address">, b: Pick<AddressInput, "district" | "upazila" | "address">) =>
  a.district === b.district && (a.upazila ?? "") === (b.upazila ?? "") && a.address.trim() === b.address.trim();

export const useAddressStore = create<AddressState>()(
  persist(
    (set, get) => ({
      addresses: [],
      defaultId: null,
      seeded: false,
      add: (a, opts) => {
        const id = newId();
        set((s) => ({
          addresses: [...s.addresses, { ...clean(a), id }],
          defaultId: opts?.makeDefault || !s.defaultId ? id : s.defaultId,
        }));
        return id;
      },
      update: (id, a) => set((s) => ({ addresses: s.addresses.map((x) => (x.id === id ? { ...clean(a), id } : x)) })),
      remove: (id) =>
        set((s) => {
          const addresses = s.addresses.filter((x) => x.id !== id);
          return { addresses, defaultId: s.defaultId === id ? (addresses[0]?.id ?? null) : s.defaultId };
        }),
      setDefault: (id) => set({ defaultId: id }),
      remember: (a) => get().addresses.find((x) => sameAddress(x, a))?.id ?? get().add(a),
    }),
    { name: "nandonik-addresses", storage: createJSONStorage(() => localStorage), partialize: ({ addresses, defaultId, seeded }) => ({ addresses, defaultId, seeded }) },
  ),
);

export function defaultAddress(s: Pick<AddressState, "addresses" | "defaultId">): SavedAddress | null {
  return s.addresses.find((a) => a.id === s.defaultId) ?? s.addresses[0] ?? null;
}

/**
 * The first time the address book is used, import the address saved on the old profile
 * (it becomes the default) and the delivery addresses of past orders.
 */
export function ensureAddressBook() {
  const book = useAddressStore.getState();
  if (book.seeded) return;
  const profile = useProfileStore.getState().profile;
  if (profile?.district && profile.address) {
    book.remember({ label: "বাসা", name: profile.name, phone: profile.phone, district: profile.district, upazila: profile.upazila ?? "", address: profile.address });
  }
  const orders = [...useOrdersStore.getState().orders].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  for (const o of orders) {
    useAddressStore.getState().remember({ label: "বাসা", name: o.customerName, phone: o.phone, district: o.district, upazila: o.upazila ?? "", address: o.address });
  }
  useAddressStore.setState({ seeded: true });
}
