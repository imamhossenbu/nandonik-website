"use client";

import { useRouter } from "next/navigation";
import { KeyRound, Loader2, Lock, Mail, Phone, User } from "lucide-react";
import { useState } from "react";
import { PasswordInput } from "@/components/account/PasswordInput";
import { card, CardTitle, PasswordForm, PhotoCard } from "@/components/account/ProfileCards";
import { Button } from "@/components/ui/Button";
import { FormField, inputClass } from "@/components/ui/FormField";
import { changeMyEmail, saveMyProfile, sendMyEmailCode } from "@/lib/admin/actions/profile";
import { useAction } from "@/lib/hooks/useAction";

type Me = { name: string; phone: string; email: string; avatar: string | null };
type Errors = Record<string, string>;

function Details({ me }: { me: Me }) {
  const { run, busy } = useAction();
  const [v, setV] = useState({ name: me.name, phone: me.phone });
  const [errors, setErrors] = useState<Errors>({});
  return (
    <section className={card}>
      <CardTitle icon={User} title="আপনার তথ্য" />
      <form noValidate className="space-y-5" onSubmit={async (e) => { e.preventDefault(); const r = await run(() => saveMyProfile(v), "প্রোফাইল সেভ হয়েছে"); setErrors(r.ok ? {} : (r.fields ?? {})); }}>
        <div className="grid gap-4 sm:grid-cols-2">
          <FormField id="me-name" label="আপনার নাম" icon={User} error={errors.name}><input id="me-name" autoComplete="name" maxLength={100} placeholder="যেমন: রহিম উদ্দিন" value={v.name} onChange={(e) => setV({ ...v, name: e.target.value })} aria-invalid={!!errors.name} className={inputClass(true)} /></FormField>
          <FormField id="me-phone" label="মোবাইল নম্বর" optional icon={Phone} error={errors.phone}><input id="me-phone" type="tel" autoComplete="tel" placeholder="যেমন: 01712345678" value={v.phone} onChange={(e) => setV({ ...v, phone: e.target.value })} aria-invalid={!!errors.phone} className={inputClass(true)} /></FormField>
        </div>
        <Button type="submit" variant="cta" disabled={busy}>{busy && <Loader2 className="h-4 w-4 animate-spin" />} সেভ করুন</Button>
      </form>
    </section>
  );
}

/** The email used to log in. The new one counts only after a code sent to it is entered. */
function LoginEmail({ email: now }: { email: string }) {
  const { run, busy } = useAction();
  const [step, setStep] = useState<"view" | "ask" | "code">("view");
  const [v, setV] = useState({ email: "", password: "", code: "", token: "" });
  const [errors, setErrors] = useState<Errors>({});
  const close = () => { setStep("view"); setV({ email: "", password: "", code: "", token: "" }); setErrors({}); };
  const spin = busy && <Loader2 className="h-4 w-4 animate-spin" />;

  const send = async () => {
    const r = await run(() => sendMyEmailCode({ email: v.email, password: v.password }));
    setErrors(r.ok ? {} : (r.fields ?? {}));
    if (!r.ok) return;
    setV((x) => ({ ...x, email: r.data.email, password: "", code: "", token: r.data.token }));
    setStep("code");
  };
  const confirm = async () => {
    const r = await run(() => changeMyEmail({ email: v.email, code: v.code, token: v.token }), "ইমেইল বদলানো হয়েছে। এখন থেকে নতুন ইমেইল দিয়ে লগইন করুন");
    if (r.ok) close();
    else setErrors(r.fields ?? {});
  };

  return (
    <section className={card}>
      <CardTitle icon={Mail} title="লগইন ইমেইল" text="এই ইমেইল দিয়ে লগইন করেন, আর পাসওয়ার্ড ভুলে গেলে কোডও এখানেই আসে" />
      {step === "view" && (
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="font-latin text-ink min-w-0 font-medium break-all">{now}</p>
          <Button type="button" variant="outline" onClick={() => setStep("ask")}>ইমেইল বদলান</Button>
        </div>
      )}
      {step === "ask" && (
        <form noValidate className="space-y-4" onSubmit={(e) => { e.preventDefault(); send(); }}>
          <div className="grid gap-4 sm:grid-cols-2">
            <FormField id="me-email" label="নতুন ইমেইল" icon={Mail} error={errors.email} hint="এখানে একটি কোড যাবে, তাই নিজের চালু ইমেইল দিন"><input id="me-email" type="email" autoComplete="email" placeholder="name@gmail.com" value={v.email} onChange={(e) => setV({ ...v, email: e.target.value })} aria-invalid={!!errors.email} className={inputClass(true, "font-latin")} /></FormField>
            <FormField id="me-password" label="আপনার পাসওয়ার্ড" icon={Lock} error={errors.password}><PasswordInput id="me-password" autoComplete="current-password" invalid={!!errors.password} value={v.password} onChange={(e) => setV({ ...v, password: e.target.value })} /></FormField>
          </div>
          <div className="flex flex-wrap gap-2"><Button type="submit" variant="cta" disabled={busy}>{spin} কোড পাঠান</Button><Button type="button" variant="ghost" disabled={busy} onClick={close}>থাক</Button></div>
        </form>
      )}
      {step === "code" && (
        <form noValidate className="space-y-4" onSubmit={(e) => { e.preventDefault(); confirm(); }}>
          <p className="text-muted text-sm"><strong className="font-latin text-ink break-all">{v.email}</strong> ঠিকানায় 6 সংখ্যার কোড পাঠানো হয়েছে। ইনবক্সে না পেলে স্প্যামে দেখুন।</p>
          <div className="max-w-xs"><FormField id="me-code" label="ইমেইলের কোড" icon={KeyRound} error={errors.code}><input id="me-code" inputMode="numeric" autoComplete="one-time-code" placeholder="123456" value={v.code} onChange={(e) => setV({ ...v, code: e.target.value })} aria-invalid={!!errors.code} className={inputClass(true, "font-latin tracking-widest")} /></FormField></div>
          <div className="flex flex-wrap gap-2"><Button type="submit" variant="cta" disabled={busy}>{spin} ইমেইল নিশ্চিত করুন</Button><Button type="button" variant="ghost" disabled={busy} onClick={() => { setErrors({}); setStep("ask"); }}>আবার কোড নিন</Button><Button type="button" variant="ghost" disabled={busy} onClick={close}>থাক</Button></div>
        </form>
      )}
    </section>
  );
}

export function AdminProfile({ me }: { me: Me }) {
  const router = useRouter();
  return (
    <div className="max-w-3xl space-y-5">
      <PhotoCard avatar={me.avatar} name={me.name} onChange={() => router.refresh()} />
      <Details me={me} />
      <PasswordForm />
      <LoginEmail email={me.email} />
    </div>
  );
}
