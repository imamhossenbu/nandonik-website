"use client";

import { AnimatePresence, motion } from "framer-motion";
import { Eye, EyeOff, Loader2, Lock, Phone, User } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import toast from "react-hot-toast";
import { Button } from "@/components/ui/Button";
import { cn } from "@/lib/utils/cn";
import { isValidBdPhone } from "@/lib/utils/phone";

const loginSchema = z.object({
  phone: z.string().refine(isValidBdPhone, "সঠিক মোবাইল নম্বর দিন"),
  password: z.string().min(6, "পাসওয়ার্ড কমপক্ষে 6 অক্ষরের"),
});
const registerSchema = loginSchema
  .extend({
    name: z.string().trim().min(3, "নাম লিখুন"),
    confirm: z.string(),
    terms: z.boolean().refine((v) => v, "শর্তাবলীতে সম্মতি দিন"),
  })
  .refine((v) => v.password === v.confirm, { path: ["confirm"], message: "পাসওয়ার্ড মেলেনি" });

type LoginValues = z.infer<typeof loginSchema>;
type RegisterValues = z.infer<typeof registerSchema>;

const inputCls =
  "w-full rounded-xl border border-navy/15 bg-white py-3 pr-4 pl-11 text-[15px] text-navy placeholder:text-gray-400 transition focus:border-gold focus:ring-4 focus:ring-gold/20 focus:outline-none aria-invalid:border-rose-400";

function IconField({
  id,
  label,
  icon: Icon,
  error,
  children,
}: {
  id: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  error?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="space-y-1.5">
      <label htmlFor={id} className="text-navy block text-sm font-semibold">{label}</label>
      <div className="relative">
        <Icon className="pointer-events-none absolute top-1/2 left-4 h-4.5 w-4.5 -translate-y-1/2 text-gray-400" />
        {children}
      </div>
      {error && <p role="alert" className="text-sm text-rose-600">{error}</p>}
    </div>
  );
}

function PasswordInput({ id, invalid, ...props }: { id: string; invalid: boolean } & React.ComponentProps<"input">) {
  const [show, setShow] = useState(false);
  return (
    <>
      <input id={id} type={show ? "text" : "password"} aria-invalid={invalid} className={cn(inputCls, "pr-12")} {...props} />
      <button
        type="button"
        aria-label={show ? "পাসওয়ার্ড লুকান" : "পাসওয়ার্ড দেখুন"}
        onClick={() => setShow((s) => !s)}
        className="hover:text-navy absolute top-1/2 right-3 grid h-8 w-8 -translate-y-1/2 place-items-center rounded-full text-gray-400"
      >
        {show ? <EyeOff className="h-4.5 w-4.5" /> : <Eye className="h-4.5 w-4.5" />}
      </button>
    </>
  );
}

// Phase 2 wires these to Supabase auth; until then submitting shows "coming soon".
const comingSoon = () => toast("শীঘ্রই আসছে", { icon: "⏳" });

function LoginForm() {
  const { register, handleSubmit, formState } = useForm<LoginValues>({ resolver: zodResolver(loginSchema), defaultValues: { phone: "", password: "" } });
  const { errors, isSubmitting } = formState;
  return (
    <form noValidate className="space-y-4" onSubmit={(e) => handleSubmit(comingSoon)(e)}>
      <IconField id="phone" label="মোবাইল নম্বর" icon={Phone} error={errors.phone?.message}>
        <input id="phone" type="tel" inputMode="tel" autoComplete="tel" placeholder="01XXXXXXXXX" aria-invalid={!!errors.phone} className={inputCls} {...register("phone")} />
      </IconField>
      <IconField id="password" label="পাসওয়ার্ড" icon={Lock} error={errors.password?.message}>
        <PasswordInput id="password" autoComplete="current-password" placeholder="••••••" invalid={!!errors.password} {...register("password")} />
      </IconField>
      <div className="flex justify-end">
        <button type="button" onClick={comingSoon} className="text-gold hover:text-navy text-sm font-semibold">
          পাসওয়ার্ড ভুলে গেছেন?
        </button>
      </div>
      <Button type="submit" variant="navy" size="lg" className="w-full" disabled={isSubmitting}>
        {isSubmitting && <Loader2 className="h-5 w-5 animate-spin" />}
        লগইন করুন
      </Button>
    </form>
  );
}

function RegisterForm() {
  const { register, handleSubmit, formState } = useForm<RegisterValues>({
    resolver: zodResolver(registerSchema),
    defaultValues: { name: "", phone: "", password: "", confirm: "", terms: false },
  });
  const { errors, isSubmitting } = formState;
  return (
    <form noValidate className="space-y-4" onSubmit={(e) => handleSubmit(comingSoon)(e)}>
      <IconField id="name" label="আপনার নাম" icon={User} error={errors.name?.message}>
        <input id="name" autoComplete="name" placeholder="যেমন: রহিম উদ্দিন" aria-invalid={!!errors.name} className={inputCls} {...register("name")} />
      </IconField>
      <IconField id="phone" label="মোবাইল নম্বর" icon={Phone} error={errors.phone?.message}>
        <input id="phone" type="tel" inputMode="tel" autoComplete="tel" placeholder="01XXXXXXXXX" aria-invalid={!!errors.phone} className={inputCls} {...register("phone")} />
      </IconField>
      <div className="grid gap-4 sm:grid-cols-2">
        <IconField id="password" label="পাসওয়ার্ড" icon={Lock} error={errors.password?.message}>
          <PasswordInput id="password" autoComplete="new-password" placeholder="কমপক্ষে 6 অক্ষর" invalid={!!errors.password} {...register("password")} />
        </IconField>
        <IconField id="confirm" label="পাসওয়ার্ড আবার লিখুন" icon={Lock} error={errors.confirm?.message}>
          <PasswordInput id="confirm" autoComplete="new-password" placeholder="••••••" invalid={!!errors.confirm} {...register("confirm")} />
        </IconField>
      </div>
      <div>
        <label className="flex cursor-pointer items-start gap-2.5 text-sm text-gray-600">
          <input type="checkbox" className="accent-navy mt-0.5 h-4 w-4" {...register("terms")} />
          <span>
            আমি <Link href="/return-policy" className="text-navy font-semibold underline-offset-2 hover:underline">রিটার্ন পলিসি</Link> ও শর্তাবলী পড়েছি এবং সম্মত আছি
          </span>
        </label>
        {errors.terms && <p role="alert" className="mt-1 text-sm text-rose-600">{errors.terms.message}</p>}
      </div>
      <Button type="submit" variant="navy" size="lg" className="w-full" disabled={isSubmitting}>
        {isSubmitting && <Loader2 className="h-5 w-5 animate-spin" />}
        অ্যাকাউন্ট খুলুন
      </Button>
    </form>
  );
}

export function AuthForms() {
  const [tab, setTab] = useState<"login" | "register">("login");
  const isRegister = tab === "register";

  return (
    <div className="rounded-3xl bg-white p-6 shadow-[0_30px_60px_-30px_rgba(30,58,95,0.45)] ring-1 ring-navy/8 sm:p-9">
      <h2 className="text-navy text-2xl font-bold">{isRegister ? "নতুন অ্যাকাউন্ট খুলুন" : "আবার স্বাগতম!"}</h2>
      <p className="mt-1 mb-6 text-sm text-gray-500">
        {isRegister ? "মাত্র এক মিনিটে অ্যাকাউন্ট খুলে সুবিধাগুলো নিন" : "আপনার মোবাইল নম্বর ও পাসওয়ার্ড দিয়ে লগইন করুন"}
      </p>

      <div role="tablist" aria-label="অ্যাকাউন্ট" className="relative mb-6 grid grid-cols-2 rounded-full bg-sky/50 p-1">
        {(["login", "register"] as const).map((t) => (
          <button
            key={t}
            role="tab"
            type="button"
            aria-selected={tab === t}
            onClick={() => setTab(t)}
            className={cn("relative z-10 rounded-full py-2.5 text-sm font-semibold transition-colors", tab === t ? "text-white" : "text-navy")}
          >
            {tab === t && <motion.span layoutId="auth-tab" className="bg-navy absolute inset-0 -z-10 rounded-full shadow" transition={{ type: "spring", stiffness: 400, damping: 32 }} />}
            {t === "login" ? "লগইন" : "রেজিস্টার"}
          </button>
        ))}
      </div>

      <AnimatePresence mode="wait" initial={false}>
        <motion.div key={tab} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.18 }}>
          {isRegister ? <RegisterForm /> : <LoginForm />}
        </motion.div>
      </AnimatePresence>

      <div className="my-6 flex items-center gap-3 text-xs text-gray-400">
        <span className="h-px flex-1 bg-navy/10" /> অথবা <span className="h-px flex-1 bg-navy/10" />
      </div>
      <Link href="/shop" className="border-navy/15 text-navy hover:border-navy/40 block rounded-full border py-3 text-center text-sm font-semibold transition">
        অ্যাকাউন্ট ছাড়াই অর্ডার করুন
      </Link>
      <p className="mt-4 text-center text-xs text-gray-500">অর্ডার করতে অ্যাকাউন্ট লাগে না — শুধু নাম, ফোন আর ঠিকানা দিলেই হবে।</p>
    </div>
  );
}
