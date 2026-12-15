"use client";

import { AnimatePresence, motion } from "framer-motion";
import { CheckCircle2, Loader2, Mail } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/Button";
import { subscribe } from "@/lib/actions/newsletter";
import { DEFAULTS, type SiteContent } from "@/lib/content/defaults";

export function Newsletter({ content: c = DEFAULTS.newsletter }: { content?: SiteContent["newsletter"] }) {
  const [email, setEmail] = useState("");
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState<string>();
  const send = async () => {
    setBusy(true);
    setError(undefined);
    const r = await subscribe(email).catch(() => ({ ok: false as const, error: "ইন্টারনেট সংযোগ দেখে আবার চেষ্টা করুন" }));
    setBusy(false);
    if (r.ok) setDone(true);
    else setError(r.error);
  };
  return (
    <section className="bg-ink grid items-center gap-6 rounded-2xl px-6 py-10 text-white sm:px-12 lg:grid-cols-2 lg:gap-12 lg:py-12">
      <div>
        <h2 className="text-2xl leading-tight font-semibold tracking-tight sm:text-[32px]">{c.title}</h2>
        <p className="mt-2 text-white/75">{c.text}</p>
      </div>
      <AnimatePresence mode="wait" initial={false}>
        {done ? (
          <motion.p key="done" role="status" initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }} className="flex items-center gap-3 rounded-2xl bg-white/8 px-5 py-4 ring-1 ring-white/15"><CheckCircle2 className="text-gold h-6 w-6 shrink-0" /> ধন্যবাদ! নতুন খবর এলে আপনাকে জানাব।</motion.p>
        ) : (
          <motion.form key="form" noValidate exit={{ opacity: 0, scale: 0.98 }} transition={{ duration: 0.18 }} onSubmit={(e) => { e.preventDefault(); send(); }}>
            <div className="focus-within:ring-gold flex flex-col gap-2 rounded-2xl bg-white p-1.5 ring-2 ring-transparent transition sm:flex-row">
              <div className="relative flex-1">
                <Mail aria-hidden className="absolute top-1/2 left-4 h-[18px] w-[18px] -translate-y-1/2 text-gray-500" />
                <input type="email" inputMode="email" autoComplete="email" aria-label="ইমেইল" aria-invalid={!!error} value={email} onChange={(e) => setEmail(e.target.value)} placeholder={c.placeholder} className="text-ink h-12 w-full rounded-xl bg-transparent pr-3 pl-11 text-[15px] outline-none placeholder:text-gray-400" />
              </div>
              <Button type="submit" variant="cta" disabled={busy} className="h-12 px-6">{busy && <Loader2 className="h-4 w-4 animate-spin" />} {c.button}</Button>
            </div>
            {error && <p role="alert" className="animate-row mt-2 px-2 text-sm text-rose-300">{error}</p>}
          </motion.form>
        )}
      </AnimatePresence>
    </section>
  );
}
