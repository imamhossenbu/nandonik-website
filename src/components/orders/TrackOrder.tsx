"use client";

import { AnimatePresence, motion } from "framer-motion";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Hash, Loader2, PackageSearch, Phone, SearchX } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { FormField, inputClass } from "@/components/ui/FormField";
import { trackOrder } from "@/lib/actions/orders";
import { formatDate, formatPrice } from "@/lib/utils/format";
import { isValidBdPhone } from "@/lib/utils/phone";
import type { Order } from "@/types";
import { OrderDetails } from "./OrderDetails";
import { STATUS_BADGE } from "./status";

const schema = z.object({
  orderNumber: z.string().trim().min(1, "অর্ডার নম্বর লিখুন"),
  phone: z.string().refine(isValidBdPhone, "সঠিক মোবাইল নম্বর দিন"),
});
type Values = z.infer<typeof schema>;

export function TrackOrder() {
  // undefined = not searched yet, null = not found
  const [result, setResult] = useState<Order | null | undefined>(undefined);
  const [problem, setProblem] = useState<string | null>(null);
  const { register, handleSubmit, formState } = useForm<Values>({ resolver: zodResolver(schema), defaultValues: { orderNumber: "", phone: "" } });
  const { errors, isSubmitting } = formState;

  const onSubmit = async (v: Values) => {
    const r = await trackOrder(v.orderNumber, v.phone).catch(() => ({ ok: false as const, error: "খোঁজা যায়নি — ইন্টারনেট সংযোগ দেখে আবার চেষ্টা করুন" }));
    setResult(r.ok ? r.data : undefined);
    setProblem(r.ok ? null : r.error);
  };

  return (
    <div className="space-y-6">
      <form
        noValidate
        onSubmit={(e) => handleSubmit(onSubmit)(e)}
        className="grid gap-4 rounded-2xl bg-white p-5 shadow-soft ring-1 ring-navy/8 sm:p-7 md:grid-cols-[1fr_1fr_auto] md:items-start"
      >
        <FormField id="t-number" label="অর্ডার নম্বর" icon={Hash} error={errors.orderNumber?.message}>
          <input id="t-number" placeholder="যেমন: NDK-123456" autoCapitalize="characters" aria-invalid={!!errors.orderNumber} className={inputClass(true, "font-latin uppercase placeholder:normal-case")} {...register("orderNumber")} />
        </FormField>
        <FormField id="t-phone" label="মোবাইল নম্বর" icon={Phone} error={errors.phone?.message}>
          <input id="t-phone" type="tel" inputMode="tel" autoComplete="tel" placeholder="যেমন: 01712345678" aria-invalid={!!errors.phone} className={inputClass(true)} {...register("phone")} />
        </FormField>
        <Button type="submit" variant="navy" size="lg" className="md:mt-7" disabled={isSubmitting}>
          {isSubmitting ? <Loader2 className="h-5 w-5 animate-spin" /> : <PackageSearch className="h-5 w-5" />}
          ট্র্যাক করুন
        </Button>
      </form>

      {problem && <p role="alert" className="rounded-xl bg-rose-50 px-5 py-4 text-sm text-rose-700 ring-1 ring-rose-100">{problem}</p>}

      <AnimatePresence mode="wait">
        {result === null && (
          <motion.div
            key="none"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            className="flex flex-col items-center gap-2 rounded-2xl bg-white px-6 py-10 text-center ring-1 ring-navy/8"
          >
            <span className="grid h-14 w-14 place-items-center rounded-full bg-rose-50 text-rose-500"><SearchX className="h-7 w-7" /></span>
            <p className="text-navy text-lg font-bold">অর্ডার পাওয়া যায়নি</p>
            <p className="max-w-md text-sm text-gray-600">অর্ডার নম্বর ও যে মোবাইল নম্বর দিয়ে অর্ডার করেছেন তা আবার মিলিয়ে দেখুন। অর্ডার নম্বরটি অর্ডার কনফার্মেশন পেজে দেওয়া আছে।</p>
          </motion.div>
        )}
        {result && (
          <motion.section
            key={result.id}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
            className="space-y-5 rounded-2xl bg-white p-5 ring-1 ring-navy/8 sm:p-7"
          >
            <header className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-navy font-latin text-xl font-bold">{result.orderNumber}</h2>
                <p className="text-sm text-gray-600">{formatDate(result.createdAt, true)} · মোট {formatPrice(result.total)}</p>
              </div>
              <span className={`rounded-full px-3 py-1 text-xs font-semibold ring-1 ${STATUS_BADGE[result.status].cls}`}>{STATUS_BADGE[result.status].label}</span>
            </header>
            <OrderDetails order={result} />
          </motion.section>
        )}
      </AnimatePresence>
    </div>
  );
}
