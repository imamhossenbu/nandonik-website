"use client";

import { Loader2 } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/Button";
import { FormField, inputClass } from "@/components/ui/FormField";
import { saveSettings } from "@/lib/admin/actions/catalog";
import { useAction } from "@/lib/hooks/useAction";
import type { SettingsForm as Values } from "@/lib/validation/product";
import { Panel } from "./AdminPage";

export function SettingsForm({ initial }: { initial: Values }) {
  const { run, busy } = useAction();
  const [v, setV] = useState(initial);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const field = (key: keyof Values, label: string, o: { hint?: string; type?: string; numeric?: boolean; example?: string } = {}) => (
    <FormField id={`s-${key}`} label={label} error={errors[key]} hint={o.hint}>
      <input id={`s-${key}`} type={o.type ?? "text"} inputMode={o.numeric ? "numeric" : undefined} placeholder={o.example} value={v[key]} onChange={(e) => setV({ ...v, [key]: e.target.value })} aria-invalid={!!errors[key]} className={inputClass(false)} />
    </FormField>
  );
  return (
    <form
      noValidate
      className="max-w-3xl space-y-5"
      onSubmit={async (e) => {
        e.preventDefault();
        const r = await run(() => saveSettings(v), "সেটিংস সেভ হয়েছে");
        setErrors(r.ok ? {} : (r.fields ?? {}));
      }}
    >
      <Panel title="ডেলিভারি চার্জ">
        <div className="grid grid-cols-2 gap-4">{field("inside", "ঢাকার ভেতরে (৳)", { numeric: true, example: "যেমন: 80" })}{field("outside", "ঢাকার বাইরে (৳)", { numeric: true, example: "যেমন: 120" })}</div>
      </Panel>
      <Panel title="দোকানের যোগাযোগ">
        <p className="text-muted -mt-2 mb-4 text-sm">সাইটে আর ইনভয়েসে দেখাবে। কোনোটা খালি রাখলে সেটা সাইটে থাকবে না।</p>
        <div className="grid gap-4 sm:grid-cols-2">
          {field("phone", "মোবাইল নম্বর", { type: "tel", example: "01XXXXXXXXX" })}
          {field("whatsapp", "WhatsApp নম্বর", { type: "tel", example: "01XXXXXXXXX" })}
          {field("email", "ইমেইল", { type: "email", example: "shop@example.com" })}
          {field("facebookPage", "Facebook পেজ", { example: "facebook.com/আপনার-পেজ", hint: "পেজের নাম বা পুরো লিংক" })}
          <div className="sm:col-span-2">{field("address", "ঠিকানা", { example: "বাড়ি, রাস্তা, এলাকা, জেলা" })}</div>
        </div>
      </Panel>
      <Panel title="নতুন অর্ডারের খবর">{field("alertEmail", "কোন ইমেইলে যাবে", { example: "owner@example.com", type: "email", hint: "খালি রাখলে সাইটের নিজের ইমেইলে যাবে। ক্রেতারা এটি দেখেন না" })}</Panel>
      <Button type="submit" variant="cta" disabled={busy}>{busy && <Loader2 className="h-4 w-4 animate-spin" />} সেভ করুন</Button>
    </form>
  );
}
