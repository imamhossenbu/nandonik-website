"use client";

import { AnimatePresence, motion } from "framer-motion";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Banknote, Check, Home, Loader2, Lock, MapPin, MessageSquareText, Phone, ShieldCheck, ShoppingBag, Truck, User } from "lucide-react";
import toast from "react-hot-toast";
import { Button } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/EmptyState";
import { FormField, inputClass } from "@/components/ui/FormField";
import { useShop } from "@/lib/shop-data";
import { saveAddress } from "@/lib/actions/account";
import { createOrder } from "@/lib/api/orders";
import { getDeliveryCharge, getDeliveryZone } from "@/lib/utils/delivery";
import { formatPrice } from "@/lib/utils/format";
import { checkoutSchema, type CheckoutInput, type CheckoutValues } from "@/lib/validation/checkout";
import { cartSubtotal, useCartStore } from "@/store/cart";
import { cn } from "@/lib/utils/cn";
import { useSessionStore } from "@/store/session";
import { defaultAddress, ensureAddressBook, useAddressStore, type SavedAddress } from "@/store/addresses";
import { useProfileStore } from "@/store/profile";
import { CartChanges, cartChanges, type CartChange } from "./CartChanges";
import { LocationPicker } from "./LocationPicker";
import { OrderSummary } from "./OrderSummary";

const ZONE_TEXT = {
  inside_dhaka: { label: "ঢাকার ভেতরে", days: "1–2 দিনে ডেলিভারি" },
  outside_dhaka: { label: "ঢাকার বাইরে", days: "2–4 দিনে ডেলিভারি" },
} as const;

function Section({ step, title, icon: Icon, children, delay = 0 }: { step: number; title: string; icon: React.ComponentType<{ className?: string }>; children: React.ReactNode; delay?: number }) {
  return (
    <motion.section
      initial={{ opacity: 0.35, y: 4 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45, delay, ease: [0.22, 1, 0.36, 1] }}
      className="rounded-2xl bg-white p-5 ring-1 ring-navy/8 shadow-soft sm:p-7"
    >
      <header className="mb-5 flex items-center gap-3">
        <span className="bg-navy relative grid h-10 w-10 place-items-center rounded-xl text-white">
          <Icon className="h-5 w-5" />
          <span className="bg-gold absolute -top-1.5 -right-1.5 grid h-5 w-5 place-items-center rounded-full text-xs font-bold text-white ring-2 ring-white">{step}</span>
        </span>
        <h2 className="text-navy text-lg font-bold">{title}</h2>
      </header>
      <div className="space-y-4">{children}</div>
    </motion.section>
  );
}

export function CheckoutForm() {
  const router = useRouter();
  const charges = useShop().settings.deliveryCharge;
  const cartItems = useCartStore((s) => s.items);
  // Snapshot of the ordered lines: the cart is cleared before navigation finishes,
  // and the summary must keep showing what was ordered until the success page loads.
  const [placed, setPlaced] = useState<typeof cartItems | null>(null);
  const items = placed ?? cartItems;
  const clear = useCartStore((s) => s.clear);
  const submitting = useRef(false);
  // What the server found different from the customer's screen; shown until the next attempt.
  const [changes, setChanges] = useState<CartChange[]>([]);
  const blocked = items.some((i) => changes.some((c) => c.gone && c.productId === i.productId && c.variantId === i.variantId));
  const guest = useSessionStore((s) => s.status !== "member");

  const { register, handleSubmit, control, formState, setValue } = useForm<CheckoutInput, unknown, CheckoutValues>({
    resolver: zodResolver(checkoutSchema),
    defaultValues: (() => {
      // Pre-fill from the default saved address (read once: the gate renders this after the stores have loaded).
      ensureAddressBook();
      const a = defaultAddress(useAddressStore.getState());
      const p = useProfileStore.getState().profile;
      return { customerName: a?.name || p?.name || "", phone: a?.phone || p?.phone || "", district: a?.district ?? "", upazila: a?.upazila ?? "", address: a?.address ?? "", note: "" };
    })(),
  });
  const saved = useAddressStore((s) => s.addresses);
  const [chosen, setChosen] = useState<string | null>(() => defaultAddress(useAddressStore.getState())?.id ?? null);
  const choose = (a: SavedAddress) => {
    setChosen(a.id);
    const opts = { shouldValidate: formState.isSubmitted };
    setValue("customerName", a.name, opts);
    setValue("phone", a.phone, opts);
    setValue("district", a.district, opts);
    setValue("upazila", a.upazila, opts);
    setValue("address", a.address, opts);
  };
  const district = useWatch({ control, name: "district" });
  const upazila = useWatch({ control, name: "upazila" });
  const errors = formState.errors;

  if (items.length === 0) {
    return <EmptyState icon={ShoppingBag} title="আপনার কার্ট খালি" description="চেকআউট করতে আগে কার্টে পণ্য যোগ করুন।" actionHref="/shop" actionLabel="শপিং করুন" />;
  }

  const onSubmit = async (values: CheckoutValues) => {
    if (submitting.current) return;
    submitting.current = true;
    try {
      const result = await createOrder({ ...values, note: values.note || undefined, items });
      if (!result.ok) {
        submitting.current = false;
        if (result.reason === "error") {
          toast.error(result.error);
          return;
        }
        setChanges(cartChanges(items, result.lines));
        useCartStore.getState().applyChanges(result.lines);
        return;
      }
      const profiles = useProfileStore.getState();
      if (!profiles.profile) profiles.save({ name: values.customerName, phone: values.phone });
      const before = useAddressStore.getState().addresses.length;
      const address = { label: "বাসা", name: values.customerName, phone: values.phone, district: values.district, upazila: values.upazila, address: values.address };
      useAddressStore.getState().remember(address);
      if (!guest && useAddressStore.getState().addresses.length > before) {
        // The order is already placed, so a failure here only means the address is not saved.
        saveAddress({ ...address, makeDefault: false })
          .then((r) => r.ok && useAddressStore.setState(r.data))
          .catch(() => {});
      }
      setPlaced(items);
      clear();
      router.push("/order/success");
    } catch {
      submitting.current = false;
      toast.error("অর্ডার করা যায়নি, আবার চেষ্টা করুন");
    }
  };

  const zone = district ? getDeliveryZone(district) : null;
  const deliveryCharge = district ? getDeliveryCharge(district, charges) : null;
  const busy = formState.isSubmitting || placed !== null;

  return (
    <form noValidate onSubmit={(e) => handleSubmit(onSubmit)(e)} className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1fr)_420px] lg:gap-8">
      <div className="min-w-0 space-y-5">
        <Section step={1} title="যোগাযোগের তথ্য" icon={User}>
          {guest && <p className="text-muted -mt-2 text-sm">অ্যাকাউন্ট খোলা লাগবে না — গেস্ট হিসেবেই অর্ডার করতে পারবেন।</p>}
          <div className="grid gap-4 sm:grid-cols-2">
            <FormField id="customerName" label="আপনার নাম" icon={User} error={errors.customerName?.message}>
              <input id="customerName" autoComplete="name" placeholder="যেমন: রহিম উদ্দিন" aria-invalid={!!errors.customerName} className={inputClass(true)} {...register("customerName")} />
            </FormField>
            <FormField id="phone" label="মোবাইল নম্বর" icon={Phone} error={errors.phone?.message} hint="এই নম্বরে ফোন করে অর্ডার কনফার্ম করা হবে">
              <input id="phone" type="tel" inputMode="tel" autoComplete="tel" placeholder="যেমন: 01712345678" aria-invalid={!!errors.phone} className={inputClass(true)} {...register("phone")} />
            </FormField>
          </div>
        </Section>

        <Section step={2} title="ডেলিভারি ঠিকানা" icon={Truck} delay={0.08}>
          {saved.length > 0 && (
            <div role="radiogroup" aria-label="সেভ করা ঠিকানা" className="-mx-1 -my-1 flex snap-x gap-2.5 overflow-x-auto scroll-px-1 p-1 pb-2 [scrollbar-width:none]">
              {saved.map((a) => (
                <button
                  key={a.id}
                  type="button"
                  role="radio"
                  aria-checked={chosen === a.id}
                  onClick={() => choose(a)}
                  className={cn(
                    "w-56 shrink-0 snap-start rounded-xl p-3.5 text-left ring-1 transition",
                    chosen === a.id ? "bg-cta/5 ring-2 ring-cta" : "bg-white ring-hairline hover:ring-ink/30",
                  )}
                >
                  <span className="text-ink flex items-center gap-1.5 text-sm font-semibold">
                    <MapPin className="h-4 w-4" /> {a.label}
                    {chosen === a.id && <Check className="text-cta ml-auto h-4 w-4" strokeWidth={3} />}
                  </span>
                  <span className="text-muted mt-1 line-clamp-2 block text-xs">{a.address}, {a.upazila ? `${a.upazila}, ` : ""}{a.district}</span>
                </button>
              ))}
              {!guest && <Link href="/dashboard/addresses" className="text-cta grid w-36 shrink-0 place-items-center rounded-xl border border-dashed border-hairline p-3.5 text-center text-sm font-medium hover:bg-surface">
                ঠিকানা ম্যানেজ করুন
              </Link>}
            </div>
          )}
          <LocationPicker
            district={district}
            upazila={upazila}
            charges={charges}
            onDistrictChange={(v) => {
              if (v !== district) setValue("upazila", "", { shouldValidate: formState.isSubmitted });
              setValue("district", v, { shouldValidate: formState.isSubmitted });
            }}
            onUpazilaChange={(v) => setValue("upazila", v, { shouldValidate: formState.isSubmitted })}
            districtError={errors.district?.message}
            upazilaError={errors.upazila?.message}
          />
          <AnimatePresence initial={false}>
            {zone && (
              <motion.div
                key="zone"
                data-testid="district-zone"
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                exit={{ opacity: 0, height: 0 }}
                transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
                className="overflow-hidden"
              >
                <motion.div key={zone} initial={{ opacity: 0.2, x: -8 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.3 }} className="flex items-center gap-3 rounded-xl bg-sky/50 px-4 py-3 ring-1 ring-sky">
                  <span className="text-navy grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-white">
                    <Truck className="h-4.5 w-4.5" />
                  </span>
                  <div className="min-w-0 flex-1 text-sm">
                    <p className="text-navy font-semibold">{ZONE_TEXT[zone].label}</p>
                    <p className="text-gray-600">{ZONE_TEXT[zone].days}</p>
                  </div>
                  <span className="text-navy text-base font-bold">{formatPrice(charges[zone])}</span>
                </motion.div>
              </motion.div>
            )}
          </AnimatePresence>
          <FormField id="address" label="পূর্ণ ঠিকানা" icon={Home} iconTop error={errors.address?.message}>
            <textarea id="address" rows={3} autoComplete="street-address" placeholder="বাড়ি/ফ্ল্যাট নম্বর, রোড, এলাকা, থানা" aria-invalid={!!errors.address} className={inputClass(true, "resize-none")} {...register("address")} />
          </FormField>
          <FormField id="note" label="অতিরিক্ত নোট" optional icon={MessageSquareText} iconTop error={errors.note?.message}>
            <textarea id="note" rows={2} placeholder="যেমন: বিকেল 5টার পর ফোন দিন" className={inputClass(true, "resize-none")} {...register("note")} />
          </FormField>
        </Section>

        <Section step={3} title="পেমেন্ট পদ্ধতি" icon={Banknote} delay={0.16}>
          <div className="border-gold relative flex items-center gap-4 rounded-xl border-2 bg-cream/60 p-4">
            <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-white text-navy ring-1 ring-gold/30">
              <Banknote className="h-5 w-5" />
            </span>
            <div className="flex-1">
              <p className="text-navy font-semibold">ক্যাশ অন ডেলিভারি</p>
              <p className="text-sm text-gray-600">পণ্য হাতে পেয়ে, দেখে তারপর টাকা দিন</p>
            </div>
            <span className="bg-gold grid h-6 w-6 place-items-center rounded-full text-white">
              <Check className="h-4 w-4" strokeWidth={3} />
            </span>
          </div>
        </Section>
      </div>

      <motion.div
        initial={{ opacity: 0.35, y: 4 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45, delay: 0.12, ease: [0.22, 1, 0.36, 1] }}
        className="space-y-4 lg:sticky lg:top-24 lg:self-start"
      >
        {changes.length > 0 && <CartChanges changes={changes} inCart={items} onRemove={(c) => useCartStore.getState().removeItem(c.productId, c.variantId)} />}
        <OrderSummary items={items} subtotal={cartSubtotal(items)} deliveryCharge={deliveryCharge} zone={zone} />
        <Button type="submit" variant="cta" size="lg" className="w-full" disabled={busy || blocked}>
          {busy ? (
            <>
              <Loader2 className="h-5 w-5 animate-spin" /> অর্ডার হচ্ছে…
            </>
          ) : (
            <>
              <Lock className="h-4.5 w-4.5" /> অর্ডার কনফার্ম করুন
            </>
          )}
        </Button>
        <p className="flex items-center justify-center gap-1.5 text-center text-xs text-gray-600">
          <ShieldCheck className="h-4 w-4 text-emerald-600" />
          অর্ডারের পর আমাদের প্রতিনিধি ফোন করে নিশ্চিত করবেন
        </p>
      </motion.div>
    </form>
  );
}
