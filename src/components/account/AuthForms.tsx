"use client";

import { AnimatePresence, motion } from "framer-motion";
import { Loader2, Lock, Mail, Phone, User } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import toast from "react-hot-toast";
import { Checkbox } from "@/components/ui/Checkbox";
import { Button } from "@/components/ui/Button";
import { FormField, inputClass } from "@/components/ui/FormField";
import { cn } from "@/lib/utils/cn";
import type { ActionResult } from "@/lib/action-result";
import { login, register as registerAccount, requestReset, resetPassword, verifyRegistration } from "@/lib/auth/actions";
import { safeNext } from "@/lib/utils/next-path";
import { emailField, loginSchema, registerSchema } from "@/lib/validation/account";
import { CodeForm } from "./CodeForm";
import { PasswordInput } from "./PasswordInput";

// The server checks the same rules; the form adds the repeated password and the terms.
const formSchema = registerSchema
  .extend({ confirm: z.string(), terms: z.boolean().refine((v) => v, "শর্তাবলীতে সম্মতি দিন") })
  .refine((v) => v.password === v.confirm, { path: ["confirm"], message: "পাসওয়ার্ড মেলেনি", when: () => true });

type LoginValues = z.input<typeof loginSchema>;
type RegisterValues = z.input<typeof formSchema>;

const forgotSchema = z.object({ email: emailField });

const inputCls = inputClass(true);
const IconField = FormField;

/** What to repeat once the emailed code is entered. Held in memory only. */
interface Pending {
  email: string;
  password: string;
  resend: () => Promise<ActionResult<unknown>>;
}
interface StepProps {
  onDone: (admin?: boolean) => void;
  onCode: (p: Pending) => void;
}

function FormError({ text }: { text?: string }) {
  if (!text) return null;
  return <p role="alert" className="rounded-xl bg-rose-50 px-4 py-3 text-sm text-rose-700 ring-1 ring-rose-200">{text}</p>;
}

function LoginForm({ onDone, onCode, onForgot }: StepProps & { onForgot: () => void }) {
  const { register, handleSubmit, formState, setError } = useForm<LoginValues>({ resolver: zodResolver(loginSchema), defaultValues: { email: "", password: "", remember: true } });
  const { errors, isSubmitting } = formState;
  const submit = async (v: LoginValues) => {
    const r = await login(v);
    if (!r.ok) return setError("root", { message: r.error });
    if (r.data.step === "code") return onCode({ email: r.data.email, password: v.password, resend: () => login(v) });
    onDone(r.data.admin);
  };
  return (
    <form noValidate className="space-y-4" onSubmit={(e) => handleSubmit(submit)(e)}>
      <IconField id="email" label="ইমেইল" icon={Mail} error={errors.email?.message}>
        <input id="email" type="email" inputMode="email" autoComplete="email" placeholder="যেমন: rahim@gmail.com" aria-invalid={!!errors.email} className={inputCls} {...register("email")} />
      </IconField>
      <IconField id="password" label="পাসওয়ার্ড" icon={Lock} error={errors.password?.message}>
        <PasswordInput id="password" autoComplete="current-password" placeholder="আপনার পাসওয়ার্ড" invalid={!!errors.password} {...register("password")} />
      </IconField>
      <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
        <label className="text-ink flex cursor-pointer items-center gap-2.5 text-sm"><Checkbox {...register("remember")} /> আমাকে মনে রাখুন</label>
        <button type="button" onClick={onForgot} className="text-cta text-sm font-semibold underline-offset-4 hover:underline">
          পাসওয়ার্ড ভুলে গেছেন?
        </button>
      </div>
      <FormError text={errors.root?.message} />
      <Button type="submit" variant="navy" size="lg" className="w-full" disabled={isSubmitting}>
        {isSubmitting && <Loader2 className="h-5 w-5 animate-spin" />}
        লগইন করুন
      </Button>
    </form>
  );
}

function RegisterForm({ onCode }: Pick<StepProps, "onCode">) {
  const { register, handleSubmit, formState, setError } = useForm<RegisterValues>({
    resolver: zodResolver(formSchema),
    defaultValues: { name: "", phone: "", email: "", password: "", confirm: "", terms: false },
  });
  const { errors, isSubmitting } = formState;
  const submit = async ({ name, phone, email, password }: RegisterValues) => {
    const send = () => registerAccount({ name, phone, email, password });
    const r = await send();
    if (!r.ok) return setError("root", { message: r.error });
    if (r.data.step === "code") onCode({ email: r.data.email, password, resend: send });
  };
  return (
    <form noValidate className="space-y-4" onSubmit={(e) => handleSubmit(submit)(e)}>
      <IconField id="name" label="আপনার নাম" icon={User} error={errors.name?.message}>
        <input id="name" autoComplete="name" placeholder="যেমন: রহিম উদ্দিন" aria-invalid={!!errors.name} className={inputCls} {...register("name")} />
      </IconField>
      <IconField id="phone" label="মোবাইল নম্বর" icon={Phone} error={errors.phone?.message}>
        <input id="phone" type="tel" inputMode="tel" autoComplete="tel" placeholder="যেমন: 01712345678" aria-invalid={!!errors.phone} className={inputCls} {...register("phone")} />
      </IconField>
      <IconField id="email" label="ইমেইল" icon={Mail} error={errors.email?.message}>
        <input id="email" type="email" inputMode="email" autoComplete="email" placeholder="যেমন: rahim@gmail.com" aria-invalid={!!errors.email} className={inputCls} {...register("email")} />
      </IconField>
      <div className="grid gap-4 sm:grid-cols-2">
        <IconField id="password" label="পাসওয়ার্ড" icon={Lock} error={errors.password?.message}>
          <PasswordInput id="password" autoComplete="new-password" placeholder="কমপক্ষে 8 অক্ষর" invalid={!!errors.password} {...register("password")} />
        </IconField>
        <IconField id="confirm" label="পাসওয়ার্ড আবার লিখুন" icon={Lock} error={errors.confirm?.message}>
          <PasswordInput id="confirm" autoComplete="new-password" placeholder="পাসওয়ার্ডটি আবার লিখুন" invalid={!!errors.confirm} {...register("confirm")} />
        </IconField>
      </div>
      <div>
        <label className="flex cursor-pointer items-start gap-2.5 text-sm text-gray-600">
          <Checkbox className="mt-0.5" {...register("terms")} />
          <span>
            আমি <Link href="/return-policy" className="text-navy font-semibold underline-offset-2 hover:underline">রিটার্ন পলিসি</Link> ও শর্তাবলী পড়েছি এবং সম্মত আছি
          </span>
        </label>
        {errors.terms && <p role="alert" className="mt-1 text-sm text-rose-600">{errors.terms.message}</p>}
      </div>
      <FormError text={errors.root?.message} />
      <Button type="submit" variant="navy" size="lg" className="w-full" disabled={isSubmitting}>
        {isSubmitting && <Loader2 className="h-5 w-5 animate-spin" />}
        অ্যাকাউন্ট খুলুন
      </Button>
    </form>
  );
}

function ForgotForm({ onSent, onBack }: { onSent: (email: string) => void; onBack: () => void }) {
  const { register, handleSubmit, formState, setError } = useForm({ resolver: zodResolver(forgotSchema), defaultValues: { email: "" } });
  const { errors, isSubmitting } = formState;
  const submit = async (v: { email: string }) => {
    const r = await requestReset(v.email);
    if (!r.ok) return setError("email", { message: r.error });
    onSent(r.data.email);
  };
  return (
    <form noValidate className="space-y-4" onSubmit={(e) => handleSubmit(submit)(e)}>
      <IconField id="email" label="ইমেইল" icon={Mail} error={errors.email?.message}>
        <input id="email" type="email" inputMode="email" autoComplete="email" placeholder="যেমন: rahim@gmail.com" aria-invalid={!!errors.email} className={inputCls} {...register("email")} />
      </IconField>
      <Button type="submit" variant="navy" size="lg" className="w-full" disabled={isSubmitting}>
        {isSubmitting && <Loader2 className="h-5 w-5 animate-spin" />}
        কোড পাঠান
      </Button>
      <button type="button" onClick={onBack} className="hover:text-navy mx-auto block text-sm text-gray-600 underline-offset-2 hover:underline">
        লগইনে ফিরে যান
      </button>
    </form>
  );
}

type Step = { name: "form" } | { name: "code"; pending: Pending } | { name: "forgot" } | { name: "reset"; email: string };

export function AuthForms() {
  const [tab, setTab] = useState<"login" | "register">("login");
  const [step, setStep] = useState<Step>({ name: "form" });
  const router = useRouter();
  const isRegister = tab === "register";

  const enter = (admin?: boolean) => {
    toast.success("লগইন হয়েছে");
    router.push(safeNext(new URLSearchParams(window.location.search).get("next"), admin ? "/admin" : undefined));
    router.refresh();
  };
  const toForm = () => setStep({ name: "form" });

  if (step.name !== "form") {
    const forgot = step.name === "forgot";
    return (
      <div className="rounded-2xl bg-white p-6 shadow-soft ring-1 ring-navy/8 sm:p-9">
        <h2 className="text-navy text-2xl font-bold">{step.name === "code" ? "ইমেইল নিশ্চিত করুন" : "পাসওয়ার্ড রিসেট"}</h2>
        <p className="mt-1 mb-6 text-sm text-gray-600">
          {forgot ? "আপনার ইমেইল দিন, আমরা একটি কোড পাঠাব" : step.name === "code" ? "কোডটি লিখলেই অ্যাকাউন্ট চালু হবে" : "এই ইমেইলে অ্যাকাউন্ট থাকলে একটি কোড পাবেন। সেটি আর নতুন পাসওয়ার্ড দিন"}
        </p>
        {step.name === "forgot" && <ForgotForm onSent={(email) => setStep({ name: "reset", email })} onBack={toForm} />}
        {step.name === "code" && (
          <CodeForm
            email={step.pending.email}
            submitLabel="নিশ্চিত করুন"
            onSubmit={async (code) => {
              const r = await verifyRegistration({ email: step.pending.email, code, password: step.pending.password });
              if (r.ok) enter();
              return r;
            }}
            onResend={step.pending.resend}
            onBack={toForm}
          />
        )}
        {step.name === "reset" && (
          <CodeForm
            withPassword
            email={step.email}
            submitLabel="পাসওয়ার্ড বদলান"
            onSubmit={async (code, password) => {
              const r = await resetPassword({ email: step.email, code, password });
              if (r.ok) enter();
              return r;
            }}
            onResend={() => requestReset(step.email)}
            onBack={() => setStep({ name: "forgot" })}
          />
        )}
      </div>
    );
  }

  return (
    <div className="rounded-2xl bg-white p-6 shadow-soft ring-1 ring-navy/8 sm:p-9">
      <h2 className="text-navy text-2xl font-bold">{isRegister ? "নতুন অ্যাকাউন্ট খুলুন" : "আবার স্বাগতম!"}</h2>
      <p className="mt-1 mb-6 text-sm text-gray-600">
        {isRegister ? "মাত্র এক মিনিটে অ্যাকাউন্ট খুলে সুবিধাগুলো নিন" : "আপনার ইমেইল ও পাসওয়ার্ড দিয়ে লগইন করুন"}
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
          {isRegister ? (
            <RegisterForm onCode={(pending) => setStep({ name: "code", pending })} />
          ) : (
            <LoginForm onDone={enter} onCode={(pending) => setStep({ name: "code", pending })} onForgot={() => setStep({ name: "forgot" })} />
          )}
        </motion.div>
      </AnimatePresence>

      <div className="my-6 flex items-center gap-3 text-xs text-gray-500">
        <span className="h-px flex-1 bg-navy/10" /> অথবা <span className="h-px flex-1 bg-navy/10" />
      </div>
      <Link href="/shop" className="border-navy/15 text-navy hover:border-navy/40 block rounded-full border py-3 text-center text-sm font-semibold transition">
        অ্যাকাউন্ট ছাড়াই অর্ডার করুন
      </Link>
      <p className="mt-4 text-center text-xs text-gray-600">অর্ডার করতে অ্যাকাউন্ট লাগে না — শুধু নাম, ফোন আর ঠিকানা দিলেই হবে।</p>
    </div>
  );
}
