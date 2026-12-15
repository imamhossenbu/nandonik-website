"use client";

import { AnimatePresence } from "framer-motion";
import { useRouter } from "next/navigation";
import { CircleCheck, Loader2, Pause, Send } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/Button";
import { dropWaiting, retryFailed, sendSome } from "@/lib/admin/actions/campaigns";
import type { Campaign } from "@/lib/admin/campaigns";
import { useAction } from "@/lib/hooks/useAction";
import { formatNumber } from "@/lib/utils/format";
import { Panel } from "./AdminPage";
import { ConfirmDialog } from "./ConfirmDialog";

const NOTES = {
  limit: "আজকের মতো পাঠানো শেষ। Gmail দিনে সীমিত ইমেইল পাঠাতে দেয়। কাল এই পাতায় এসে “বাকিদের পাঠান” চাপুন।",
  stopped: "Gmail এখন ইমেইল নিচ্ছে না। কিছুক্ষণ পরে আবার চেষ্টা করুন। যাঁরা পেয়ে গেছেন, তাঁদের কাছে দ্বিতীয়বার যাবে না।",
};

/** Asks the server for a few seconds of sending at a time, until nobody is waiting. Leaving the page pauses it. */
export function CampaignSender({ campaign: c, auto }: { campaign: Campaign; auto: boolean }) {
  const router = useRouter();
  const { run, busy } = useAction();
  const [sending, setSending] = useState(false);
  const [note, setNote] = useState("");
  const [ask, setAsk] = useState(false);
  // The round that may go on; a newer number stops the older one.
  const round = useRef(0);
  const started = useRef(false);

  const start = useCallback(async () => {
    const mine = ++round.current;
    setSending(true);
    setNote("");
    while (mine === round.current) {
      const r = await sendSome(c.id).catch(() => ({ ok: false as const, error: "ইন্টারনেট সংযোগ দেখে আবার চেষ্টা করুন" }));
      router.refresh();
      if (r.ok && r.data.state === "more") continue;
      if (mine !== round.current) return;
      setNote(!r.ok ? r.error : r.data.state === "limit" || r.data.state === "stopped" ? NOTES[r.data.state] : "");
      break;
    }
    if (mine === round.current) setSending(false);
  }, [c.id, router]);
  const pause = useCallback(() => { round.current++; setSending(false); }, []);

  useEffect(() => {
    const t = setTimeout(() => {
      if (!auto || started.current) return;
      started.current = true;
      void start();
    });
    return () => { clearTimeout(t); pause(); };
  }, [auto, start, pause]);

  const total = c.sent + c.failed + c.waiting;
  const percent = total ? Math.round(((c.sent + c.failed) / total) * 100) : 100;
  const finished = c.waiting === 0;
  return (
    <Panel>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p role="status" className="text-ink flex items-center gap-2 font-semibold">
          {finished ? <CircleCheck className="h-5 w-5 text-emerald-600" /> : sending ? <Loader2 className="text-cta h-5 w-5 animate-spin" /> : <Pause className="text-muted h-5 w-5" />}
          {finished ? "পাঠানো শেষ" : sending ? "পাঠানো হচ্ছে, পাতাটি খোলা রাখুন" : "পাঠানো থেমে আছে"}
        </p>
        {!finished && (
          <div className="flex gap-2">
            {sending
              ? <Button type="button" size="sm" variant="outline" onClick={pause}><Pause className="h-4 w-4" /> থামান</Button>
              : <><Button type="button" size="sm" variant="ghost" onClick={() => setAsk(true)}>বাকিদের বাদ দিন</Button><Button type="button" size="sm" variant="cta" onClick={start}><Send className="h-4 w-4" /> বাকিদের পাঠান</Button></>}
          </div>
        )}
      </div>
      <div role="progressbar" aria-label="কতটা পাঠানো হয়েছে" aria-valuenow={percent} aria-valuemin={0} aria-valuemax={100} className="bg-surface mt-4 h-2.5 overflow-hidden rounded-full"><div className="h-full rounded-full bg-emerald-600 transition-[width] duration-500" style={{ width: `${percent}%` }} /></div>
      <dl className="mt-4 grid grid-cols-3 gap-2 text-center">
        {([["গেছে", c.sent, "text-emerald-700"], ["বাকি", c.waiting, "text-ink"], ["যায়নি", c.failed, c.failed ? "text-rose-600" : "text-ink"]] as const).map(([label, n, color]) => <div key={label} className="bg-surface rounded-xl px-2 py-3"><dt className="text-muted text-xs">{label}</dt><dd className={`text-xl font-bold tabular-nums ${color}`}>{formatNumber(n)}</dd></div>)}
      </dl>
      {note && <p role="alert" className="mt-4 rounded-xl bg-amber-50 px-4 py-3 text-sm text-amber-800">{note}</p>}
      {c.failed > 0 && !sending && <Button type="button" size="sm" variant="outline" disabled={busy} className="mt-4" onClick={async () => { if ((await run(() => retryFailed(c.id))).ok) void start(); }}>যেগুলো যায়নি আবার পাঠান</Button>}
      <AnimatePresence>
        {ask && <ConfirmDialog danger title={`বাকি ${formatNumber(c.waiting)} জনকে বাদ দেবেন?`} confirmLabel="হ্যাঁ, বাদ দিন" busy={busy} onClose={() => setAsk(false)} onConfirm={async () => { await run(() => dropWaiting(c.id), "বাকিদের আর পাঠানো হবে না"); setAsk(false); setNote(""); }}>এই ইমেইলটি তাঁরা আর পাবেন না। তাঁরা তালিকায় থাকবেন, পরের ইমেইল পাবেন।</ConfirmDialog>}
      </AnimatePresence>
    </Panel>
  );
}
