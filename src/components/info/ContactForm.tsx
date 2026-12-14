"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Loader2, Send } from "lucide-react";
import toast from "react-hot-toast";
import { Button } from "@/components/ui/Button";
import { delay } from "@/lib/utils/delay";
import { isValidBdPhone } from "@/lib/utils/phone";

const schema = z.object({
  name: z.string().trim().min(2, "নাম লিখুন"),
  phone: z.string().refine(isValidBdPhone, "সঠিক মোবাইল নম্বর দিন"),
  topic: z.string(),
  message: z.string().trim().min(10, "বার্তা কমপক্ষে 10 অক্ষরের লিখুন").max(1000, "বার্তা 1000 অক্ষরের মধ্যে রাখুন"),
});
type Values = z.infer<typeof schema>;

const TOPICS = ["অর্ডার সংক্রান্ত", "ডেলিভারি", "রিটার্ন / রিফান্ড", "পণ্য সম্পর্কে প্রশ্ন", "অন্যান্য"];
const inputCls =
  "w-full rounded-xl border border-navy/15 bg-white px-4 py-3 text-[15px] text-navy placeholder:text-gray-400 focus:border-gold focus:ring-4 focus:ring-gold/20 focus:outline-none aria-invalid:border-rose-400";

function Field({ id, label, error, children }: { id: string; label: string; error?: string; children: React.ReactNode }) {
  return (
    <div className="space-y-1.5">
      <label htmlFor={id} className="text-navy block text-sm font-semibold">{label}</label>
      {children}
      {error && <p role="alert" className="text-sm text-rose-600">{error}</p>}
    </div>
  );
}

export function ContactForm() {
  const { register, handleSubmit, reset, formState } = useForm<Values>({
    resolver: zodResolver(schema),
    defaultValues: { name: "", phone: "", topic: TOPICS[0], message: "" },
  });
  const { errors, isSubmitting } = formState;

  // Phase 2 stores the message in Supabase; for now it is acknowledged only.
  const onSubmit = async () => {
    await delay(600);
    toast.success("বার্তা পাঠানো হয়েছে — শীঘ্রই আমরা যোগাযোগ করব");
    reset();
  };

  return (
    <form noValidate onSubmit={(e) => handleSubmit(onSubmit)(e)} className="space-y-4 rounded-3xl bg-white p-6 shadow-[0_20px_50px_-30px_rgba(30,58,95,0.4)] ring-1 ring-navy/8 sm:p-8">
      <div>
        <h2 className="text-navy text-xl font-bold">বার্তা পাঠান</h2>
        <p className="mt-1 text-sm text-gray-500">সাধারণত কয়েক ঘণ্টার মধ্যে উত্তর দিই।</p>
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field id="c-name" label="আপনার নাম" error={errors.name?.message}>
          <input id="c-name" autoComplete="name" aria-invalid={!!errors.name} className={inputCls} {...register("name")} />
        </Field>
        <Field id="c-phone" label="মোবাইল নম্বর" error={errors.phone?.message}>
          <input id="c-phone" type="tel" inputMode="tel" placeholder="01XXXXXXXXX" aria-invalid={!!errors.phone} className={inputCls} {...register("phone")} />
        </Field>
      </div>
      <Field id="c-topic" label="বিষয়">
        <select id="c-topic" className={inputCls} {...register("topic")}>
          {TOPICS.map((t) => (
            <option key={t}>{t}</option>
          ))}
        </select>
      </Field>
      <Field id="c-message" label="বার্তা" error={errors.message?.message}>
        <textarea id="c-message" rows={5} placeholder="আপনার প্রশ্ন বা সমস্যা লিখুন…" aria-invalid={!!errors.message} className={inputCls} {...register("message")} />
      </Field>
      <Button type="submit" variant="navy" size="lg" className="w-full" disabled={isSubmitting}>
        {isSubmitting ? <Loader2 className="h-5 w-5 animate-spin" /> : <Send className="h-4.5 w-4.5" />}
        বার্তা পাঠান
      </Button>
    </form>
  );
}
