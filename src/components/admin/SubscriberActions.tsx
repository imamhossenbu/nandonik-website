"use client";

import { AnimatePresence } from "framer-motion";
import { Trash2 } from "lucide-react";
import { useState } from "react";
import { removeSubscriber } from "@/lib/admin/actions/newsletter";
import { useAction } from "@/lib/hooks/useAction";
import { ConfirmDialog } from "./ConfirmDialog";
import { CopyButton } from "./CopyButton";

export function SubscriberActions({ id, email }: { id: string; email: string }) {
  const { run, busy } = useAction();
  const [asking, setAsking] = useState(false);
  return (
    <span className="flex justify-end gap-1">
      <CopyButton text={email} label={`${email} কপি করুন`} />
      <button type="button" aria-label={`${email} মুছুন`} onClick={() => setAsking(true)} className="text-muted rounded-lg p-2 transition hover:bg-rose-50 hover:text-rose-600"><Trash2 className="h-4 w-4" /></button>
      <AnimatePresence>{asking && <ConfirmDialog title="ইমেইলটি মুছবেন?" confirmLabel="মুছুন" danger busy={busy} onClose={() => setAsking(false)} onConfirm={async () => { await run(() => removeSubscriber(id), "তালিকা থেকে মুছে ফেলা হয়েছে"); setAsking(false); }}><span className="font-latin">{email}</span> তালিকায় আর থাকবে না।</ConfirmDialog>}</AnimatePresence>
    </span>
  );
}
