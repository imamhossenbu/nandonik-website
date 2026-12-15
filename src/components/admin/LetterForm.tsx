"use client";

import { AnimatePresence } from "framer-motion";
import { useRouter } from "next/navigation";
import { Loader2, Search, Send } from "lucide-react";
import { useState, useSyncExternalStore } from "react";
import { Button } from "@/components/ui/Button";
import { Checkbox } from "@/components/ui/Checkbox";
import { FormField, inputClass } from "@/components/ui/FormField";
import { createCampaign, sendTestLetter } from "@/lib/admin/actions/campaigns";
import type { MailChoice } from "@/lib/admin/campaigns";
import { newsletterMail } from "@/lib/email/templates";
import { useAction } from "@/lib/hooks/useAction";
import { formatNumber, formatPrice } from "@/lib/utils/format";
import { letterSchema, MAX_MAIL_PRODUCTS } from "@/lib/validation/newsletter";
import { Panel } from "./AdminPage";
import { ConfirmDialog } from "./ConfirmDialog";
import { Fresh, useFormSaved } from "./Fresh";
import { Thumb } from "./Thumb";

interface Props {
  products: MailChoice[];
  /** How many would get it now. */
  receivers: number;
  leftToday: number;
  myEmail: string;
}

export const LetterForm = (props: Props) => <Fresh><Form {...props} /></Fresh>;

const never = () => () => {};

function Form({ products, receivers, leftToday, myEmail }: Props) {
  const onSaved = useFormSaved();
  const router = useRouter();
  const test = useAction();
  const all = useAction();
  const [v, setV] = useState({ subject: "", body: "", products: [] as string[] });
  const [to, setTo] = useState(myEmail);
  // Made once, so pressing twice makes one campaign.
  const [id] = useState(() => crypto.randomUUID());
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [q, setQ] = useState("");
  const [ask, setAsk] = useState(false);
  const site = useSyncExternalStore(never, () => window.location.origin, () => "");
  const set = (change: Partial<typeof v>) => setV((x) => ({ ...x, ...change }));
  const chosen = v.products.flatMap((x) => products.find((p) => p.id === x) ?? []);
  const shown = products.filter((p) => p.name.toLowerCase().includes(q.trim().toLowerCase()));
  const full = v.products.length >= MAX_MAIL_PRODUCTS;
  const preview = newsletterMail("", { subject: v.subject.trim() || "ইমেইলের বিষয়", body: v.body.trim() || "আপনার লেখা এখানে দেখা যাবে।" }, chosen, site, "#").html;

  const valid = () => {
    const r = letterSchema.safeParse(v);
    setErrors(r.success ? {} : Object.fromEntries(r.error.issues.map((i) => [String(i.path[0]), i.message])));
    return r.success;
  };
  const sendTest = async () => {
    if (!valid()) return;
    const r = await test.run(() => sendTestLetter({ ...v, to }), "পরীক্ষার ইমেইল পাঠানো হয়েছে, ইনবক্স দেখুন");
    setErrors(r.ok ? {} : (r.fields ?? {}));
  };
  const sendAll = async () => {
    const r = await all.run(() => createCampaign(id, v));
    setAsk(false);
    if (!r.ok) return setErrors(r.fields ?? {});
    onSaved();
    router.push(`/admin/newsletter/${id}?send=1`);
  };

  return (
    <form noValidate className="grid grid-cols-[minmax(0,1fr)] items-start gap-5 lg:grid-cols-[repeat(2,minmax(0,1fr))]" onSubmit={(e) => { e.preventDefault(); if (valid()) setAsk(true); }}>
      <div className="space-y-5">
        <Panel title="কী লিখবেন">
          <div className="space-y-4">
            <FormField id="l-subject" label="বিষয়" error={errors.subject} hint="ইনবক্সে সবার আগে এটাই চোখে পড়ে"><input id="l-subject" maxLength={120} placeholder="যেমন: ঈদের নতুন আতর এসে গেছে" value={v.subject} onChange={(e) => set({ subject: e.target.value })} aria-invalid={!!errors.subject} className={inputClass(false)} /></FormField>
            <FormField id="l-body" label="লেখা" error={errors.body} hint="ফাঁকা লাইন দিলে নতুন প্যারা হবে। পুরো লিংক লিখলে সেটাতে চাপ দেওয়া যাবে।"><textarea id="l-body" rows={8} maxLength={5000} placeholder={"আসসালামু আলাইকুম,\n\nএই সপ্তাহে নতুন কী এসেছে বা কী অফার চলছে লিখুন।"} value={v.body} onChange={(e) => set({ body: e.target.value })} aria-invalid={!!errors.body} className={inputClass(false, "min-h-48")} /></FormField>
          </div>
        </Panel>
        <Panel title={`কোন পণ্য দেখাবেন (${formatNumber(v.products.length)}/${formatNumber(MAX_MAIL_PRODUCTS)})`}>
          <p className="text-muted -mt-2 mb-3 text-sm">না দিলেও চলে। ছবি, আজকের দাম আর পণ্যের লিংক ইমেইলে বসে যাবে।</p>
          <div className="relative mb-2">
            <Search className="text-muted absolute top-1/2 left-4 h-4 w-4 -translate-y-1/2" />
            <input type="text" enterKeyHint="search" onKeyDown={(e) => { if (e.key === "Enter") e.preventDefault(); }} value={q} onChange={(e) => setQ(e.target.value)} aria-label="পণ্য খুঁজুন" placeholder="পণ্যের নাম" className={inputClass(true)} />
          </div>
          <ul className="max-h-80 overflow-y-auto">
            {shown.map((p) => {
              const on = v.products.includes(p.id);
              return (
                <li key={p.id}>
                  <label className="hover:bg-surface flex cursor-pointer items-center gap-3 rounded-xl px-2 py-2 has-disabled:cursor-not-allowed has-disabled:opacity-50">
                    <Checkbox checked={on} disabled={full && !on} onChange={(e) => set({ products: e.target.checked ? [...v.products, p.id] : v.products.filter((x) => x !== p.id) })} />
                    <Thumb src={p.image} className="h-10 w-10" />
                    <span className="text-ink min-w-0 flex-1 truncate text-sm font-medium">{p.name}</span>
                    <span className="text-right text-sm whitespace-nowrap tabular-nums">{p.oldPrice && <s className="text-muted text-xs">{formatPrice(p.oldPrice)}</s>} {formatPrice(p.price)}</span>
                  </label>
                </li>
              );
            })}
            {shown.length === 0 && <li className="text-muted py-8 text-center text-sm">কোনো পণ্য পাওয়া যায়নি</li>}
          </ul>
          {errors.products && <p role="alert" className="mt-2 text-sm text-rose-600">{errors.products}</p>}
        </Panel>
      </div>

      <div className="space-y-5 lg:sticky lg:top-5">
        <Panel title="ইমেইলটি এমন দেখাবে">
          {/* No scripts and no navigation inside: it is only a picture of the email. */}
          <iframe title="ইমেইলের নমুনা" sandbox="" srcDoc={preview} className="bg-surface h-[28rem] w-full rounded-xl ring-1 ring-black/5" />
        </Panel>
        <Panel title="আগে নিজেকে পাঠিয়ে দেখুন">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
            <div className="flex-1"><FormField id="l-to" label="কোন ইমেইলে" error={errors.to}><input id="l-to" type="email" placeholder="name@gmail.com" value={to} onChange={(e) => setTo(e.target.value)} aria-invalid={!!errors.to} className={inputClass(false, "font-latin")} /></FormField></div>
            <Button type="button" variant="outline" disabled={test.busy} onClick={sendTest} className="h-12 shrink-0">{test.busy && <Loader2 className="h-4 w-4 animate-spin" />} পরীক্ষা পাঠান</Button>
          </div>
        </Panel>
        <Button type="submit" variant="cta" size="lg" disabled={all.busy || receivers === 0} className="w-full"><Send className="h-4 w-4" /> সবাইকে পাঠান ({formatNumber(receivers)} জন)</Button>
        {receivers === 0 && <p className="text-muted text-center text-sm">তালিকায় এখনো আসল কোনো ইমেইল নেই। ডেমো ঠিকানায় (example.com) ইমেইল যায় না।</p>}
      </div>

      <AnimatePresence>
        {ask && (
          <ConfirmDialog title={`${formatNumber(receivers)} জনকে পাঠাবেন?`} confirmLabel="হ্যাঁ, পাঠান" busy={all.busy} onConfirm={sendAll} onClose={() => setAsk(false)}>
            <p>বিষয়: <strong className="text-ink">{v.subject}</strong></p>
            <p className="mt-2">একবার পাঠানো ইমেইল আর ফেরানো যায় না।</p>
            {receivers > leftToday && <p className="mt-3 rounded-xl bg-amber-50 px-4 py-3 text-amber-800">আজ আর {formatNumber(leftToday)}টি পাঠানো যাবে, কারণ Gmail দিনে সীমিত ইমেইল পাঠাতে দেয়। বাকিগুলো কাল এখান থেকেই পাঠাতে পারবেন।</p>}
          </ConfirmDialog>
        )}
      </AnimatePresence>
    </form>
  );
}
