"use client";

import { CircleCheck, Loader2, MailX } from "lucide-react";
import { useState } from "react";
import { Button, ButtonLink } from "@/components/ui/Button";
import { unsubscribe } from "@/lib/actions/newsletter";

/** Asks first, because email apps open links by themselves to check them. */
export function Unsubscribe({ token }: { token: string }) {
  const [state, setState] = useState<"ask" | "busy" | "done">("ask");
  const [error, setError] = useState("");
  const leave = async () => {
    setState("busy");
    const r = await unsubscribe(token).catch(() => ({ ok: false as const, error: "ইন্টারনেট সংযোগ দেখে আবার চেষ্টা করুন" }));
    setError(r.ok ? "" : r.error);
    setState(r.ok ? "done" : "ask");
  };
  const gone = state === "done";
  const Icon = gone ? CircleCheck : MailX;
  return (
    <div className="animate-pop flex flex-col items-center rounded-2xl bg-white px-6 py-12 text-center ring-1 ring-black/5">
      <Icon className={gone ? "h-10 w-10 text-emerald-600" : "text-gold h-10 w-10"} strokeWidth={1.5} />
      <h1 className="text-ink mt-4 text-xl font-bold">{gone ? "আর ইমেইল যাবে না" : "ইমেইল বন্ধ করবেন?"}</h1>
      <p role={gone ? "status" : undefined} className="text-muted mt-2 text-sm">{gone ? "আপনার ইমেইল তালিকা থেকে মুছে ফেলা হয়েছে। অর্ডারের খবর আগের মতোই পাবেন।" : "নতুন পণ্য আর অফারের খবর আপনাকে আর পাঠানো হবে না। অর্ডারের খবর আগের মতোই পাবেন।"}</p>
      {error && <p role="alert" className="mt-3 text-sm text-rose-600">{error}</p>}
      <div className="mt-6">{gone ? <ButtonLink href="/" variant="outline">দোকানে ফিরুন</ButtonLink> : <Button type="button" variant="cta" disabled={state === "busy"} onClick={leave}>{state === "busy" && <Loader2 className="h-4 w-4 animate-spin" />} হ্যাঁ, বন্ধ করুন</Button>}</div>
    </div>
  );
}
