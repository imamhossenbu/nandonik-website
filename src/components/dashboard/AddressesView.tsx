"use client";

import { AnimatePresence, motion } from "framer-motion";
import { CheckCircle2, MapPin, MapPinned, Pencil, Phone, Plus, Star, Trash2 } from "lucide-react";
import { useState } from "react";
import toast from "react-hot-toast";
import Skeleton from "react-loading-skeleton";
import { Button } from "@/components/ui/Button";
import { deleteAddress, saveAddress, setDefaultAddress } from "@/lib/actions/account";
import type { ActionResult } from "@/lib/action-result";
import type { AddressBook } from "@/lib/api/account";
import { useHydrated } from "@/lib/hooks/useHydrated";
import { cn } from "@/lib/utils/cn";
import { formatNumber } from "@/lib/utils/format";
import type { AddressFormInput, AddressFormValues } from "@/lib/validation/profile";
import { useAddressStore, type SavedAddress } from "@/store/addresses";
import { useProfileStore } from "@/store/profile";
import { useSessionStore } from "@/store/session";
import { AddressForm } from "./AddressForm";

type Editing = { mode: "new" } | { mode: "edit"; address: SavedAddress } | null;

export function AddressesView() {
  const hydrated = useHydrated();
  const ready = useSessionStore((s) => s.status !== "unknown");

  const addresses = useAddressStore((s) => s.addresses);
  const defaultId = useAddressStore((s) => s.defaultId) ?? addresses[0]?.id;
  const [busy, setBusy] = useState(false);
  const [editing, setEditing] = useState<Editing>(null);

  if (!hydrated || !ready) return <Skeleton count={2} height={140} className="mb-4" borderRadius="1rem" />;

  const profile = useProfileStore.getState().profile;
  const blank: AddressFormInput = { label: "বাসা", name: profile?.name ?? "", phone: profile?.phone ?? "", district: "", upazila: "", address: "", makeDefault: addresses.length === 0 };

  /** Runs a change on the server and shows the address book it returns. */
  const change = async (action: () => Promise<ActionResult<AddressBook>>, message: string) => {
    setBusy(true);
    const r = await action().catch(() => ({ ok: false as const, error: "ইন্টারনেট সংযোগ দেখে আবার চেষ্টা করুন" }));
    setBusy(false);
    if (!r.ok) {
      toast.error(r.error);
      return false;
    }
    useAddressStore.setState({ addresses: r.data.addresses, defaultId: r.data.defaultId });
    toast.success(message);
    return true;
  };

  const save = async (v: AddressFormValues) => {
    const id = editing?.mode === "edit" ? editing.address.id : undefined;
    if (await change(() => saveAddress(v, id), id ? "ঠিকানা আপডেট হয়েছে" : "নতুন ঠিকানা যোগ হয়েছে")) setEditing(null);
  };

  const form = editing && (
    <motion.div key={editing.mode === "edit" ? editing.address.id : "new"} initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }}>
      <AddressForm
        title={editing.mode === "edit" ? "ঠিকানা এডিট করুন" : "নতুন ঠিকানা"}
        initial={editing.mode === "edit" ? { ...editing.address, makeDefault: editing.address.id === defaultId } : blank}
        defaultLocked={editing.mode === "edit" && editing.address.id === defaultId}
        onSave={save}
        onCancel={() => setEditing(null)}
      />
    </motion.div>
  );

  if (addresses.length === 0) {
    return (
      form || (
        <div className="flex flex-col items-center gap-3 rounded-xl bg-white px-6 py-14 text-center ring-1 ring-black/5">
          <span className="bg-surface grid h-16 w-16 place-items-center rounded-full"><MapPinned className="text-ink h-8 w-8" strokeWidth={1.6} /></span>
          <p className="text-ink text-lg font-semibold">কোনো ঠিকানা সেভ নেই</p>
          <p className="text-muted max-w-sm text-sm">বাসা, অফিস — যত খুশি ঠিকানা রাখুন। ডিফল্ট ঠিকানা চেকআউটে আপনা-আপনি বসে যাবে।</p>
          <Button variant="cta" onClick={() => setEditing({ mode: "new" })}><Plus className="h-4 w-4" /> নতুন ঠিকানা যোগ করুন</Button>
        </div>
      )
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-muted text-sm">{formatNumber(addresses.length)}টি ঠিকানা সেভ আছে · চেকআউটে যেকোনোটি বেছে নিতে পারবেন</p>
        {!editing && (
          <Button variant="cta" size="sm" onClick={() => setEditing({ mode: "new" })}><Plus className="h-4 w-4" /> নতুন ঠিকানা</Button>
        )}
      </div>
      {form}
      <div className="grid gap-4 md:grid-cols-2">
        <AnimatePresence initial={false}>
          {addresses.map((a) => {
            const isDefault = a.id === defaultId;
            return (
              <motion.article
                layout
                key={a.id}
                data-testid="address-card"
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.96, transition: { duration: 0.15 } }}
                className={cn("relative flex flex-col rounded-xl bg-white p-5 ring-1 transition", isDefault ? "ring-2 ring-cta" : "ring-black/5 hover:ring-black/15")}
              >
                <div className="flex items-start gap-3">
                  <span className={cn("grid h-11 w-11 shrink-0 place-items-center rounded-xl", isDefault ? "bg-cta text-white" : "bg-surface text-ink")}>
                    <MapPin className="h-5 w-5" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="text-ink font-semibold">
                      {a.label} <span className="text-muted font-normal">· {a.upazila ? `${a.upazila}, ${a.district}` : a.district}</span>
                    </p>
                    <p className="text-muted mt-0.5 text-sm">{a.address}</p>
                    <p className="text-muted mt-1.5 flex items-center gap-1.5 text-sm">
                      <Phone className="h-3.5 w-3.5" /> {a.name} · <span className="font-latin">{a.phone}</span>
                    </p>
                  </div>
                  {isDefault && (
                    <span className="bg-cta/10 text-cta inline-flex shrink-0 items-center gap-1 rounded-full px-2.5 py-1 text-xs font-semibold">
                      <Star className="h-3 w-3 fill-current" />
                      ডিফল্ট
                    </span>
                  )}
                </div>
                <div className="border-hairline/70 mt-4 flex flex-wrap items-center gap-1 border-t pt-3 text-sm">
                  {isDefault ? (
                    <span className="mr-auto flex items-center gap-1 font-medium text-emerald-700"><CheckCircle2 className="h-4 w-4" /> চেকআউটে বসবে</span>
                  ) : (
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => change(() => setDefaultAddress(a.id), "ডিফল্ট ঠিকানা বদলানো হয়েছে")}
                      className="text-cta hover:bg-surface mr-auto rounded-lg px-2.5 py-1.5 font-medium transition"
                    >
                      ডিফল্ট করুন
                    </button>
                  )}
                  <button type="button" aria-label={`${a.label} ঠিকানা এডিট করুন`} onClick={() => setEditing({ mode: "edit", address: a })} className="text-ink hover:bg-surface flex items-center gap-1 rounded-lg px-2.5 py-1.5 transition">
                    <Pencil className="h-4 w-4" /> এডিট
                  </button>
                  <button
                    type="button"
                    aria-label={`${a.label} ঠিকানা মুছুন`}
                    disabled={busy}
                    onClick={async () => {
                      if ((await change(() => deleteAddress(a.id), "ঠিকানা মুছে ফেলা হয়েছে")) && editing?.mode === "edit" && editing.address.id === a.id) setEditing(null);
                    }}
                    className="flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-rose-600 transition hover:bg-rose-50"
                  >
                    <Trash2 className="h-4 w-4" /> মুছুন
                  </button>
                </div>
              </motion.article>
            );
          })}
        </AnimatePresence>
      </div>
    </div>
  );
}
