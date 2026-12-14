"use client";

import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2, ShoppingBag } from "lucide-react";
import toast from "react-hot-toast";
import { Button } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/EmptyState";
import { DISTRICTS } from "@/data/districts";
import { createOrder } from "@/lib/api/orders";
import { cn } from "@/lib/utils/cn";
import { getDeliveryCharge, getDeliveryZone } from "@/lib/utils/delivery";
import { checkoutSchema, type CheckoutInput, type CheckoutValues } from "@/lib/validation/checkout";
import { cartSubtotal, useCartStore } from "@/store/cart";
import { OrderSummary } from "./OrderSummary";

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

export function CheckoutForm() {
  const router = useRouter();
  const cartItems = useCartStore((s) => s.items);
  // Snapshot of the ordered lines: the cart is cleared before navigation finishes,
  // and the summary must keep showing what was ordered until the success page loads.
  const [placed, setPlaced] = useState<typeof cartItems | null>(null);
  const items = placed ?? cartItems;
  const clear = useCartStore((s) => s.clear);
  const submitting = useRef(false);

  const { register, handleSubmit, control, formState } = useForm<CheckoutInput, unknown, CheckoutValues>({
    resolver: zodResolver(checkoutSchema),
    defaultValues: { customerName: "", phone: "", district: "", address: "", note: "" },
  });
  const district = useWatch({ control, name: "district" });
  const errors = formState.errors;

  if (items.length === 0) {
    return <EmptyState icon={ShoppingBag} title="আপনার কার্ট খালি" description="চেকআউট করতে আগে কার্টে পণ্য যোগ করুন।" actionHref="/shop" actionLabel="শপিং করুন" />;
  }

  const onSubmit = async (values: CheckoutValues) => {
    if (submitting.current) return;
    submitting.current = true;
    try {
      await createOrder({ ...values, note: values.note || undefined, items });
      setPlaced(items);
      clear();
      router.push("/order/success");
    } catch {
      submitting.current = false;
      toast.error("অর্ডার করা যায়নি, আবার চেষ্টা করুন");
    }
  };

  const deliveryCharge = district ? getDeliveryCharge(district) : null;
  const busy = formState.isSubmitting || placed !== null;

  return (
    <form noValidate onSubmit={(e) => handleSubmit(onSubmit)(e)} className="grid gap-8 lg:grid-cols-[1fr_400px]">
      <div className="space-y-5 rounded-3xl bg-white p-5 ring-1 ring-navy/10 sm:p-7">
        <h2 className="text-navy text-lg font-semibold">ডেলিভারির তথ্য</h2>
        <Field id="customerName" label="আপনার নাম" error={errors.customerName?.message}>
          <input id="customerName" autoComplete="name" placeholder="যেমন: রহিম উদ্দিন" aria-invalid={!!errors.customerName} className={inputCls} {...register("customerName")} />
        </Field>
        <Field id="phone" label="মোবাইল নম্বর" error={errors.phone?.message}>
          <input id="phone" type="tel" inputMode="tel" autoComplete="tel" placeholder="01XXXXXXXXX" aria-invalid={!!errors.phone} className={inputCls} {...register("phone")} />
        </Field>
        <Field id="district" label="জেলা" error={errors.district?.message}>
          <select id="district" aria-invalid={!!errors.district} className={cn(inputCls, !district && "text-gray-400")} {...register("district")}>
            <option value="">জেলা বাছাই করুন</option>
            {DISTRICTS.map((d) => (
              <option key={d} value={d}>{d}</option>
            ))}
          </select>
        </Field>
        <Field id="address" label="পূর্ণ ঠিকানা" error={errors.address?.message}>
          <textarea id="address" rows={3} autoComplete="street-address" placeholder="বাড়ি/ফ্ল্যাট নম্বর, রোড, এলাকা, থানা" aria-invalid={!!errors.address} className={inputCls} {...register("address")} />
        </Field>
        <Field id="note" label="অতিরিক্ত নোট (ঐচ্ছিক)" error={errors.note?.message}>
          <textarea id="note" rows={2} placeholder="ডেলিভারি নিয়ে কিছু বলার থাকলে লিখুন" className={inputCls} {...register("note")} />
        </Field>
      </div>

      <div className="space-y-4 lg:sticky lg:top-24 lg:self-start">
        <OrderSummary
          items={items}
          subtotal={cartSubtotal(items)}
          deliveryCharge={deliveryCharge}
          zone={district ? getDeliveryZone(district) : null}
        />
        <Button type="submit" variant="cta" size="lg" className="w-full" disabled={busy}>
          {busy ? (
            <>
              <Loader2 className="h-5 w-5 animate-spin" /> অর্ডার হচ্ছে…
            </>
          ) : (
            "অর্ডার কনফার্ম করুন"
          )}
        </Button>
        <p className="text-center text-xs text-gray-500">অর্ডারের পর আমাদের প্রতিনিধি ফোন করে নিশ্চিত করবেন।</p>
      </div>
    </form>
  );
}
