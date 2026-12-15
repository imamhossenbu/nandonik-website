"use client";

import { useEffect } from "react";
import { importDevice } from "@/lib/actions/account";
import type { Account } from "@/lib/api/account";
import { ensureAddressBook, useAddressStore } from "@/store/addresses";
import { useOrdersStore } from "@/store/orders";
import { useProfileStore } from "@/store/profile";
import { useSessionStore } from "@/store/session";

function clearDevice() {
  useOrdersStore.setState({ orders: [] });
  useAddressStore.setState({ addresses: [], defaultId: null, seeded: false });
  useProfileStore.setState({ profile: null, avatar: null, ownerId: null });
}

function show(a: Account) {
  useProfileStore.setState({ profile: a.profile.name ? a.profile : null, avatar: a.avatar, ownerId: a.id });
  useAddressStore.setState({ addresses: a.addresses, defaultId: a.defaultId, seeded: true });
}

function deviceData() {
  ensureAddressBook();
  const { addresses, defaultId } = useAddressStore.getState();
  const profile = useProfileStore.getState().profile;
  return {
    orders: useOrdersStore.getState().orders.slice(0, 20).map((o) => ({ orderNumber: o.orderNumber, phone: o.phone })),
    addresses: addresses
      .map(({ id, ...a }) => ({ ...a, upazila: a.upazila ?? "", makeDefault: id === defaultId }))
      .sort((a, b) => Number(b.makeDefault) - Number(a.makeDefault)),
    profile: profile && { name: profile.name, phone: profile.phone },
  };
}

// Login refreshes the page more than once; every refresh shares one hand-over.
let running: { id: string; result: Promise<Account | null> } | null = null;

function handOver(id: string) {
  if (running?.id !== id) {
    const mine = { id, result: importDevice(deviceData()) };
    running = mine;
    const end = () => void (running === mine && (running = null));
    mine.result.then(end, end);
  }
  return running!.result;
}

/**
 * Puts the signed-in account's details into the stores the pages read. `ownerId` records whose
 * data is on this device, so it is removed on logout and never reaches the next customer.
 * `undefined` means the account could not be read: nothing on the device is touched.
 */
export function AccountSync({ account }: { account: Account | null | undefined }) {
  useEffect(() => {
    let stale = false;
    const ownerId = useProfileStore.getState().ownerId;

    if (!account) {
      if (account === null && ownerId) clearDevice();
      useSessionStore.setState({ status: "guest", email: "", isAdmin: false });
      return;
    }

    const enter = () => useSessionStore.setState({ status: "member", email: account.email, isAdmin: account.isAdmin });
    if (ownerId) {
      if (ownerId !== account.id) clearDevice();
      show(account);
      enter();
      return;
    }

    // First login here: hand the guest data over, then show what the account has.
    useSessionStore.setState({ status: "unknown" });
    handOver(account.id)
      .then((fresh) => {
        if (stale) return;
        clearDevice();
        show(fresh ?? account);
      })
      .catch((e) => console.error("guest data not handed over:", e))
      .finally(() => !stale && enter());
    return () => {
      stale = true;
    };
  }, [account]);
  return null;
}
