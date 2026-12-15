"use client";

import { AnimatePresence } from "framer-motion";
import { useState } from "react";
import { clearOffer } from "@/lib/admin/actions/catalog";
import { useAction } from "@/lib/hooks/useAction";
import { ConfirmDialog } from "./ConfirmDialog";

export function EndOffer({ id, name, ended }: { id: string; name: string; ended: boolean }) {
  const { run, busy } = useAction();
  const [ask, setAsk] = useState(false);
  const clear = async () => {
    await run(() => clearOffer([id]), ended ? "তালিকা থেকে সরানো হয়েছে" : "অফার বন্ধ হয়েছে");
    setAsk(false);
  };
  return (
    <>
      <button type="button" disabled={busy} aria-label={`${name}: ${ended ? "সরান" : "অফার বন্ধ করুন"}`} onClick={() => (ended ? clear() : setAsk(true))} className="rounded-lg px-2.5 py-1.5 text-xs font-semibold whitespace-nowrap text-rose-600 hover:bg-rose-50 disabled:opacity-50">{ended ? "সরান" : "বন্ধ করুন"}</button>
      <AnimatePresence>{ask && <ConfirmDialog title="অফারটি বন্ধ করবেন?" confirmLabel="বন্ধ করুন" danger busy={busy} onConfirm={clear} onClose={() => setAsk(false)}>“{name}” সঙ্গে সঙ্গে আগের দামে ফিরে যাবে।</ConfirmDialog>}</AnimatePresence>
    </>
  );
}
