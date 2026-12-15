"use client";

import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2, MessageSquareText, Phone, Send, Tag, User } from "lucide-react";
import toast from "react-hot-toast";
import { Button } from "@/components/ui/Button";
import { Combobox } from "@/components/ui/Combobox";
import { FormField, inputClass } from "@/components/ui/FormField";
import { sendContactMessage } from "@/lib/actions/contact";
import { contactSchema, type ContactInput } from "@/lib/validation/contact";

const TOPICS = ["অর্ডার সংক্রান্ত", "ডেলিভারি", "রিটার্ন / রিফান্ড", "পণ্য সম্পর্কে প্রশ্ন", "অন্যান্য"];
const TOPIC_OPTIONS = TOPICS.map((t) => ({ value: t, label: t }));

export function ContactForm() {
  const { register, handleSubmit, reset, control, formState, setError } = useForm<ContactInput>({
    resolver: zodResolver(contactSchema),
    defaultValues: { name: "", phone: "", topic: TOPICS[0], message: "" },
  });
  const { errors, isSubmitting } = formState;

  const onSubmit = async (v: ContactInput) => {
    const r = await sendContactMessage(v).catch(() => ({ ok: false as const, error: "বার্তা পাঠানো যায়নি, আবার চেষ্টা করুন" }));
    if (!r.ok) {
      setError("root", { message: r.error });
      return;
    }
    toast.success("বার্তা পাঠানো হয়েছে — শীঘ্রই আমরা যোগাযোগ করব");
    reset();
  };

  return (
    <form noValidate onSubmit={(e) => handleSubmit(onSubmit)(e)} className="space-y-4 rounded-2xl bg-white p-6 shadow-soft ring-1 ring-navy/8 sm:p-8">
      <div>
        <h2 className="text-navy text-xl font-bold">বার্তা পাঠান</h2>
        <p className="mt-1 text-sm text-gray-600">সাধারণত কয়েক ঘণ্টার মধ্যে উত্তর দিই।</p>
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <FormField id="c-name" label="আপনার নাম" icon={User} error={errors.name?.message}>
          <input id="c-name" autoComplete="name" placeholder="যেমন: রহিম উদ্দিন" aria-invalid={!!errors.name} className={inputClass(true)} {...register("name")} />
        </FormField>
        <FormField id="c-phone" label="মোবাইল নম্বর" icon={Phone} error={errors.phone?.message}>
          <input id="c-phone" type="tel" inputMode="tel" autoComplete="tel" placeholder="যেমন: 01712345678" aria-invalid={!!errors.phone} className={inputClass(true)} {...register("phone")} />
        </FormField>
      </div>
      <FormField id="c-topic" label="বিষয়">
        <Controller
          control={control}
          name="topic"
          render={({ field }) => <Combobox id="c-topic" icon={Tag} value={field.value} onChange={field.onChange} onBlur={field.onBlur} options={TOPIC_OPTIONS} />}
        />
      </FormField>
      <FormField id="c-message" label="বার্তা" icon={MessageSquareText} iconTop error={errors.message?.message}>
        <textarea id="c-message" rows={5} placeholder="যেমন: আমার অর্ডার NDK-123456 কবে পৌঁছাবে?" aria-invalid={!!errors.message} className={inputClass(true, "resize-none")} {...register("message")} />
      </FormField>
      {errors.root && <p role="alert" className="rounded-xl bg-rose-50 px-4 py-3 text-sm text-rose-700 ring-1 ring-rose-100">{errors.root.message}</p>}
      <Button type="submit" variant="navy" size="lg" className="w-full" disabled={isSubmitting}>
        {isSubmitting ? <Loader2 className="h-5 w-5 animate-spin" /> : <Send className="h-4.5 w-4.5" />}
        বার্তা পাঠান
      </Button>
    </form>
  );
}
